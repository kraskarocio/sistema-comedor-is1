package ar.uba.fi.ingsoft1.product_example.promotions;

import java.time.ZoneId;
import java.util.Collections;
import java.util.List;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;

// Swagger / OpenAPI
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = """
        Logical expression that defines when a promotion applies.
        Serialized as a tagged union using the `op` field (e.g. `{ "op": "and", ... }`).
        """, oneOf = {
        Expr.And.class,
        Expr.Or.class,
        Expr.Not.class,
        Expr.Ge.class,
        Expr.Contains.class,
        Expr.SegmentIn.class,
        Expr.DateBetween.class,
        Expr.ItemInCategory.class,
        Expr.ItemCountInCategoryAtLeast.class,
        Expr.ItemUnitsInCategoryAtLeast.class,
        Expr.DayOfWeekIn.class,
        Expr.TimeOfDayBetween.class
})
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "op")
@JsonSubTypes({
        @JsonSubTypes.Type(value = Expr.And.class, name = "and"),
        @JsonSubTypes.Type(value = Expr.Or.class, name = "or"),
        @JsonSubTypes.Type(value = Expr.Not.class, name = "not"),
        @JsonSubTypes.Type(value = Expr.Ge.class, name = "ge"),
        @JsonSubTypes.Type(value = Expr.Contains.class, name = "contains"),
        @JsonSubTypes.Type(value = Expr.SegmentIn.class, name = "segmentIn"),
        @JsonSubTypes.Type(value = Expr.DateBetween.class, name = "dateBetween"),
        @JsonSubTypes.Type(value = Expr.ItemInCategory.class, name = "itemInCategory"),
        @JsonSubTypes.Type(value = Expr.ItemCountInCategoryAtLeast.class, name = "itemCountInCategoryAtLeast"),
        @JsonSubTypes.Type(value = Expr.ItemUnitsInCategoryAtLeast.class, name = "itemUnitsInCategoryAtLeast"),
        @JsonSubTypes.Type(value = Expr.DayOfWeekIn.class, name = "dayOfWeekIn"),
        @JsonSubTypes.Type(value = Expr.TimeOfDayBetween.class, name = "timeOfDayBetween"),
})
public sealed interface Expr
        permits Expr.And, Expr.Or, Expr.Not, Expr.Ge, Expr.Contains, Expr.SegmentIn, Expr.DateBetween,
        Expr.ItemInCategory, Expr.ItemCountInCategoryAtLeast, Expr.ItemUnitsInCategoryAtLeast, Expr.DayOfWeekIn,
        Expr.TimeOfDayBetween {

    boolean eval(PromoContext ctx);

    // ----- Boolean combinators -----

    @Schema(name = "ExprAnd", description = """
            Logical AND over a non-empty list of expressions.
            Evaluates to true only if all child expressions are true.
            JSON shape: `{ "op": "and", "args": [ <expr>, ... ] }`
            """)
    record And(
            @Schema(description = "Non-empty list of child expressions to AND together.") @NotNull @Size(min = 1) List<@Valid Expr> args)
            implements Expr {
        public boolean eval(PromoContext c) {
            return args != null && !args.isEmpty() && args.stream().allMatch(e -> e.eval(c));
        }
    }

    @Schema(name = "ExprOr", description = """
            Logical OR over a non-empty list of expressions.
            Evaluates to true if at least one child expression is true.
            JSON shape: `{ "op": "or", "args": [ <expr>, ... ] }`
            """)
    record Or(
            @Schema(description = "Non-empty list of child expressions to OR together.") @NotNull @Size(min = 1) List<@Valid Expr> args)
            implements Expr {
        public boolean eval(PromoContext c) {
            return args != null && args.stream().anyMatch(e -> e.eval(c));
        }
    }

    @Schema(name = "ExprNot", description = """
            Logical negation of a single expression.
            JSON shape: `{ "op": "not", "arg": <expr> }`
            """)
    record Not(
            @Schema(description = "Expression to negate.") @NotNull @Valid Expr arg) implements Expr {
        public boolean eval(PromoContext c) {
            return arg != null && !arg.eval(c);
        }
    }

    /**
     * Supports: ge("cart.subtotal", centsThreshold)
     */
    @Schema(name = "ExprGe", description = """
            Numeric comparison: cart subtotal is greater or equal than a threshold.
            Interprets `value` as an amount in cents.
            JSON example:
            `{ "op": "ge", "path": "cart.subtotal", "value": 30000 }`  // subtotal >= 300.00
            """)
    record Ge(
            @Schema(description = "Path to compare. Currently only `cart.subtotal` is supported.", example = "cart.subtotal") @NotBlank @Pattern(regexp = "cart\\.subtotal") String path,

            @Schema(description = "Threshold in cents. For example, 30000 means 300.00 in currency units.", example = "30000") @PositiveOrZero double value)
            implements Expr {
        public boolean eval(PromoContext c) {
            if (!"cart.subtotal".equals(path))
                return false;
            long subtotal = c.items().stream()
                    .mapToLong(it -> Math.round((double) it.unitPriceCents() * it.quantity()))
                    .sum();
            long threshold = Math.round(value); // treat input as cents
            return subtotal >= threshold;
        }
    }

    /**
     * Supports: contains("cart.categories", "<id or name>")
     */
    @Schema(name = "ExprContains", description = """
            Checks if the cart contains at least one item whose category is the given id or name.
            JSON example:
            `{ "op": "contains", "path": "cart.categories", "value": "Snacks" }`
            """)
    record Contains(
            @Schema(description = "Path to search in. Currently only `cart.categories` is supported.", example = "cart.categories") @NotBlank @Pattern(regexp = "cart\\.categories") String path,

            @Schema(description = """
                    Category identifier. May be a numeric id (e.g. `"12"`)
                    or a category name (e.g. `"Snacks"`).
                    """, example = "Snacks") @NotBlank String value) implements Expr {
        public boolean eval(PromoContext c) {
            if (!"cart.categories".equals(path) || value == null)
                return false;

            Long cid = tryParseLong(value);
            if (cid == null) {
                // resolve by name through the same resolver PromoContext uses
                cid = c.resolveCategoryId(CategoryKey.byName(value));
            }
            if (cid == null)
                return false;

            final long resolved = cid;
            return c.items().stream().anyMatch(it -> it.categoryIds().contains(resolved));
        }

        private static Long tryParseLong(String s) {
            try {
                return Long.valueOf(s.trim());
            } catch (Exception e) {
                return null;
            }
        }
    }

    @Schema(name = "ExprSegmentIn", description = """
            Checks if the customer belongs to at least one of the given segments.
            JSON example:
            `{ "op": "segmentIn", "segments": ["VIP", "STUDENT"] }`
            """)
    record SegmentIn(
            @Schema(description = "Non-empty set of customer segments that qualify for the promotion.", example = "[\"VIP\", \"STUDENT\"]") @NotNull @Size(min = 1) Set<@NotBlank String> segments)
            implements Expr {
        public boolean eval(PromoContext c) {
            return !Collections.disjoint(segments, c.getCustomerSegments());
        }
    }

    @Schema(name = "ExprDateBetween", description = """
            Checks if the current date is between two calendar days (inclusive).
            Dates must be in `YYYY-MM-DD` format.
            JSON example:
            `{ "op": "dateBetween", "startIso": "2025-11-01", "endIso": "2025-11-30" }`
            """)
    record DateBetween(
            @Schema(description = "Start date (inclusive) in `YYYY-MM-DD` format.", example = "2025-11-01") @NotBlank @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}") String startIso,

            @Schema(description = "End date (inclusive) in `YYYY-MM-DD` format.", example = "2025-11-30") @NotBlank @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}") String endIso)
            implements Expr {
        @AssertTrue(message = "startIso must be <= endIso")
        public boolean eval(PromoContext c) {
            var t = c.getNow().toInstant();
            var a = java.time.Instant.parse(startIso + "T00:00:00Z");
            var b = java.time.Instant.parse(endIso + "T23:59:59Z");
            return !t.isBefore(a) && !t.isAfter(b);
        }
    }

    @Schema(name = "ExprItemInCategory", description = """
            Checks if there is at least one cart line (product/combo) that belongs to the given category.
            JSON example:
            `{ "op": "itemInCategory", "category": { "by": "NAME", "value": "Alfajores" } }`
            """)
    record ItemInCategory(
            @Schema(description = "Category selector (by id or name) used to filter items.", implementation = CategoryKey.class) @NotNull @Valid CategoryKey category)
            implements Expr {
        public boolean eval(PromoContext c) {
            Long cid = c.resolveCategoryId(category);
            if (cid == null) {
                // Unknown category → condition is simply false.
                return false;
            }
            return c.items().stream().anyMatch(it -> it.categoryIds().contains(cid));
        }
    }

    /**
     * Count matching LINES (products/combos) that belong to a category (by id or
     * name).
     */
    @Schema(name = "ExprItemCountInCategoryAtLeast", description = """
            Checks if the number of distinct cart lines in a given category is at least `minLines`.
            JSON example:
            `{ "op": "itemCountInCategoryAtLeast",
               "category": { "by": "NAME", "value": "Alfajores" },
               "minLines": 3 }`
            """)
    record ItemCountInCategoryAtLeast(
            @Schema(description = "Category selector (by id or name).", implementation = CategoryKey.class) @NotNull @Valid CategoryKey category,

            @Schema(description = "Minimum number of distinct cart lines in the category.", example = "3") @PositiveOrZero int minLines)
            implements Expr {
        public boolean eval(PromoContext c) {
            Long cid = c.resolveCategoryId(category);
            if (cid == null) {
                // Unknown category → no lines match this condition.
                return false;
            }
            long lines = c.items().stream()
                    .filter(it -> it.categoryIds().contains(cid))
                    .count();
            return lines >= Math.max(0, minLines);
        }
    }

    /**
     * Sum matching UNITS (quantities) in a category (by id or name).
     */
    @Schema(name = "ExprItemUnitsInCategoryAtLeast", description = """
            Checks if the total quantity (units) in a given category is at least `minUnits`.
            JSON example:
            `{ "op": "itemUnitsInCategoryAtLeast",
               "category": { "by": "NAME", "value": "Alfajores" },
               "minUnits": 3 }`
            """)
    record ItemUnitsInCategoryAtLeast(
            @Schema(description = "Category selector (by id or name).", implementation = CategoryKey.class) @NotNull @Valid CategoryKey category,

            @Schema(description = "Minimum number of units in the category (sum of quantities).", example = "3") @PositiveOrZero int minUnits)
            implements Expr {
        public boolean eval(PromoContext c) {
            Long cid = c.resolveCategoryId(category);
            if (cid == null) {
                // Unknown category → treat as 0 units.
                return false;
            }
            double units = c.items().stream()
                    .filter(it -> it.categoryIds().contains(cid))
                    .mapToDouble(CartItemView::quantity)
                    .sum();
            return units >= Math.max(0, minUnits);
        }
    }

    @Schema(name = "ExprDayOfWeekIn", description = """
            Checks if the current day-of-week is in the given set. Uses ISO-8601 numbering: 1=Monday ... 7=Sunday.
            JSON example:
            `{ "op": "dayOfWeekIn", "days1to7": [6, 7] }`  // Saturday or Sunday
            """)
    record DayOfWeekIn(
            @Schema(description = "Set of allowed days of week (1=Mon ... 7=Sun).", example = "[6, 7]") Set<Integer> days1to7)
            implements Expr {
        public boolean eval(PromoContext c) {
            int dow = c.getNow().getDayOfWeek().getValue(); // 1=Mon..7=Sun
            return days1to7 != null && days1to7.contains(dow);
        }
    }

    @Schema(name = "ExprTimeOfDayBetween", description = """
            Checks if the current local time-of-day (in store timezone) is between two values (inclusive).
            Times must be in `HH:mm` 24-hour format.
            JSON example:
            `{ "op": "timeOfDayBetween", "startHHmm": "18:00", "endHHmm": "23:59" }`
            """)
    record TimeOfDayBetween(
            @Schema(description = "Start time-of-day (inclusive) in HH:mm 24-hour format.", example = "18:00") @NotBlank @Pattern(regexp = "^\\d{2}:\\d{2}$") String startHHmm,

            @Schema(description = "End time-of-day (inclusive) in HH:mm 24-hour format.", example = "23:59") @NotBlank @Pattern(regexp = "^\\d{2}:\\d{2}$") String endHHmm)
            implements Expr {

        // All time-of-day conditions for promotions are interpreted in Argentina time.
        private static final ZoneId PROMO_ZONE = ZoneId.of("America/Argentina/Buenos_Aires");

        @Override
        public boolean eval(PromoContext c) {
            var now = c.getNow()
                    .atZoneSameInstant(PROMO_ZONE)
                    .toLocalTime();
            var start = java.time.LocalTime.parse(startHHmm);
            var end = java.time.LocalTime.parse(endHHmm);

            if (!start.isAfter(end)) {
                // Normal case, same-day window (e.g. 18:00–23:59)
                return !now.isBefore(start) && !now.isAfter(end);
            } else {
                // Window crosses midnight (e.g. 22:00–02:00)
                return !now.isBefore(start) || !now.isAfter(end);
            }
        }
    }

}

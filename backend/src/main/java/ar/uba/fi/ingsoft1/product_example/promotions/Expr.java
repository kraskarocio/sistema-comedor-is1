package ar.uba.fi.ingsoft1.product_example.promotions;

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
})
public sealed interface Expr
        permits Expr.And, Expr.Or, Expr.Not, Expr.Ge, Expr.Contains, Expr.SegmentIn, Expr.DateBetween,
        Expr.ItemInCategory, Expr.ItemCountInCategoryAtLeast, Expr.ItemUnitsInCategoryAtLeast, Expr.DayOfWeekIn {

    boolean eval(PromoContext ctx);

    // ----- Boolean combinators -----

    record And(@NotNull @Size(min = 1) List<@Valid Expr> args) implements Expr {
        public boolean eval(PromoContext c) {
            return args != null && !args.isEmpty() && args.stream().allMatch(e -> e.eval(c));
        }
    }

    record Or(@NotNull @Size(min = 1) List<@Valid Expr> args) implements Expr {
        public boolean eval(PromoContext c) {
            return args != null && args.stream().anyMatch(e -> e.eval(c));
        }
    }

    record Not(@NotNull @Valid Expr arg) implements Expr {
        public boolean eval(PromoContext c) {
            return arg != null && !arg.eval(c);
        }
    }

    /** Supports: ge("cart.subtotal", centsThreshold) */
    record Ge(@NotBlank @Pattern(regexp = "cart\\.subtotal") String path,
              @PositiveOrZero double value) implements Expr {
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

    /** Supports: contains("cart.categories", "<id or name>") */
    record Contains(@NotBlank @Pattern(regexp = "cart\\.categories") String path,
                    @NotBlank String value) implements Expr {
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

    record SegmentIn(@NotNull @Size(min = 1) Set<@NotBlank String> segments) implements Expr {
        public boolean eval(PromoContext c) {
            return !Collections.disjoint(segments, c.getCustomerSegments());
        }
    }

    record DateBetween(@NotBlank @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}") String startIso,
                       @NotBlank @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}") String endIso) implements Expr {
        @AssertTrue(message = "startIso must be <= endIso")
        public boolean eval(PromoContext c) {
            var t = c.getNow().toInstant();
            var a = java.time.Instant.parse(startIso + "T00:00:00Z");
            var b = java.time.Instant.parse(endIso + "T23:59:59Z");
            return !t.isBefore(a) && !t.isAfter(b);
        }
    }

    record ItemInCategory(@NotNull @Valid CategoryKey category) implements Expr {
        public boolean eval(PromoContext c) {
            Long cid = c.resolveCategoryId(category);
            return c.items().stream().anyMatch(it -> it.categoryIds().contains(cid));
        }
    }

    // Count matching LINES (products/combos) that belong to a category (by id or
    // name).
    record ItemCountInCategoryAtLeast(
            @NotNull @Valid CategoryKey category,
            @PositiveOrZero int minLines) implements Expr {
        public boolean eval(PromoContext c) {
            long cid = c.resolveCategoryId(category);
            long lines = c.items().stream()
                    .filter(it -> it.categoryIds().contains(cid))
                    .count();
            return lines >= Math.max(0, minLines);
        }
    }

    // Sum matching UNITS (quantities) in a category (by id or name).
    record ItemUnitsInCategoryAtLeast(
            @NotNull @Valid CategoryKey category,
            @PositiveOrZero int minUnits) implements Expr {
        public boolean eval(PromoContext c) {
            long cid = c.resolveCategoryId(category);
            double units = c.items().stream()
                    .filter(it -> it.categoryIds().contains(cid))
                    .mapToDouble(CartItemView::quantity)
                    .sum();
            return units >= Math.max(0, minUnits);
        }
    }

    record DayOfWeekIn(Set<Integer> days1to7) implements Expr {
        public boolean eval(PromoContext c) {
            int dow = c.getNow().getDayOfWeek().getValue(); // 1=Mon..7=Sun
            return days1to7 != null && days1to7.contains(dow);
        }
    }
}

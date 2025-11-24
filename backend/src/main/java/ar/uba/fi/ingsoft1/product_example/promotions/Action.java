package ar.uba.fi.ingsoft1.product_example.promotions;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;

// Swagger / OpenAPI
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Discount action applied when the promotion condition (`Expr`) is satisfied.", oneOf = {
        Action.PercentOff.class,
        Action.FixedOff.class,
        Action.PercentOffOnItems.class,
        Action.FixedOffOnItems.class,
        Action.PercentOffCheapestInSelector.class,
        Action.NForMInSelector.class,
        Action.BuyXGetY.class
})
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "op")
@JsonSubTypes({
        @JsonSubTypes.Type(value = Action.PercentOff.class, name = "percentOff"),
        @JsonSubTypes.Type(value = Action.FixedOff.class, name = "fixedOff"),
        @JsonSubTypes.Type(value = Action.PercentOffOnItems.class, name = "percentOffOnItems"),
        @JsonSubTypes.Type(value = Action.FixedOffOnItems.class, name = "fixedOffOnItems"),
        @JsonSubTypes.Type(value = Action.PercentOffCheapestInSelector.class, name = "percentOffCheapestInSelector"),
        @JsonSubTypes.Type(value = Action.NForMInSelector.class, name = "nForMInSelector"),
        @JsonSubTypes.Type(value = Action.BuyXGetY.class, name = "buyXGetY"),
})
public sealed interface Action
        permits Action.PercentOff,
        Action.FixedOff,
        Action.PercentOffOnItems,
        Action.FixedOffOnItems, Action.PercentOffCheapestInSelector,
        Action.NForMInSelector, Action.BuyXGetY {

    /** Return discount in cents (non-negative). */
    int apply(PricingContext ctx);

    /** Percent off the whole cart, or just a single category (by id or name). */
    @Schema(name = "ActionPercentOff", description = "Percentage discount on the whole cart, or limited to a given category.")
    public record PercentOff(
            @Schema(description = "Percentage to discount, in range [0, 100].", example = "20.0") @DecimalMin(value = "0.0") @DecimalMax("100.0") double percent,

            @Schema(description = "Optional category scope (id or name). If null, discount applies to the whole cart.", example = "Alfajores", nullable = true) String scopeCategory,

            @Schema(description = "Optional maximum total discount in cents for this action.", example = "30000", nullable = true) @PositiveOrZero Integer capCents)
            implements Action {
        @Override
        public int apply(PricingContext ctx) {
            int base = (scopeCategory == null)
                    ? ctx.cartSubtotalCents()
                    : ctx.subtotalForCategoryId(resolveCategoryIdFlexible(ctx, scopeCategory));

            long raw = Math.round(Math.max(0.0, percent) / 100.0 * base);
            int d = clampNonNegativeInt(raw);
            if (capCents != null)
                d = Math.min(d, Math.max(0, capCents));
            // never exceed cart subtotal
            return Math.min(d, ctx.cartSubtotalCents());
        }
    }

    /** Fixed off the whole cart, or just a single category (by id or name). */
    @Schema(name = "ActionFixedOff", description = "Fixed discount amount in cents, applied to the whole cart or a single category.")
    public record FixedOff(
            @Schema(description = "Fixed discount amount in cents.", example = "1500") @PositiveOrZero int amountCents,

            @Schema(description = "Optional category scope (id or name). If null, discount applies to the whole cart.", example = "Alfajores", nullable = true) String scopeCategory,

            @Schema(description = "Optional maximum total discount in cents for this action.", example = "30000", nullable = true) @PositiveOrZero Integer capCents)
            implements Action {
        @Override
        public int apply(PricingContext ctx) {
            int base = (scopeCategory == null)
                    ? ctx.cartSubtotalCents()
                    : ctx.subtotalForCategoryId(resolveCategoryIdFlexible(ctx, scopeCategory));

            int d = Math.max(0, Math.min(amountCents, base));
            if (capCents != null)
                d = Math.min(d, Math.max(0, capCents));
            return d;
        }
    }

    // ===== Per-item actions (already good) =====

    @Schema(name = "ActionPercentOffOnItems", description = "Percentage discount on each item matching a selector, with optional caps per line and total.")
    public record PercentOffOnItems(
            @Schema(description = "Percentage to discount on each matching line, in range [0, 100].", example = "10.0") @DecimalMin("0.0") @DecimalMax("100.0") double percent,

            @Schema(description = "Selector that chooses which cart items receive the discount.") @NotNull @Valid ItemSelector selector,

            @Schema(description = "Optional maximum discount in cents per line (product/combo).", example = "500", nullable = true) @PositiveOrZero Integer capPerLineCents,

            @Schema(description = "Optional maximum total discount in cents for this action.", example = "5000", nullable = true) @PositiveOrZero Integer capTotalCents)
            implements Action {
        @Override
        public int apply(PricingContext ctx) {
            double pct = Math.max(0.0, percent);
            long running = 0L;

            for (var it : (Iterable<CartItemView>) ctx.match(selector)::iterator) {
                long lineBase = Math.round((double) it.unitPriceCents() * it.quantity());
                if (lineBase <= 0)
                    continue;

                long raw = Math.round(lineBase * (pct / 100.0));
                long line = Math.min(raw, lineBase);

                if (capPerLineCents != null)
                    line = Math.min(line, Math.max(0, capPerLineCents));

                running += line;
                if (capTotalCents != null && running >= capTotalCents) {
                    running = Math.max(0, capTotalCents);
                    break;
                }
            }
            return clampNonNegativeInt(running);
        }
    }

    @Schema(name = "ActionFixedOffOnItems", description = "Fixed discount per line (or per unit) for items selected by an ItemSelector.")
    public record FixedOffOnItems(
            @Schema(description = "Discount amount in cents per line or per unit (depending on `perUnit`).", example = "200") @PositiveOrZero int offPerLineCents,

            @Schema(description = "Selector that chooses which cart items receive the discount.") @NotNull @Valid ItemSelector selector,

            @Schema(description = "If true, discount is applied per unit; otherwise per line.", example = "false") boolean perUnit,

            @Schema(description = "Optional maximum total discount in cents for this action.", example = "5000", nullable = true) @PositiveOrZero Integer capTotalCents)
            implements Action {
        @Override
        public int apply(PricingContext ctx) {
            int per = Math.max(0, offPerLineCents);
            long running = 0L;

            for (var it : (Iterable<CartItemView>) ctx.match(selector)::iterator) {
                double lineUnits = perUnit ? it.quantity() : 1.0;
                long raw = Math.round(per * lineUnits);
                long lineBase = Math.round((double) it.unitPriceCents() * it.quantity());
                long line = Math.min(raw, Math.max(0L, lineBase));

                running += line;
                if (capTotalCents != null && running >= capTotalCents) {
                    running = Math.max(0, capTotalCents);
                    break;
                }
            }
            return clampNonNegativeInt(running);
        }
    }

    /**
     * Apply a percent discount to the N cheapest matching LINES (by line total =
     * unitPriceCents * quantity).
     * Useful for “2x1 on the cheapest” or “50% off the cheapest N items” inside a
     * selector.
     */
    @Schema(name = "ActionPercentOffCheapestInSelector", description = "Percentage discount on the N cheapest matching lines inside a selector.")
    public record PercentOffCheapestInSelector(
            @Schema(description = "Percentage to discount on each selected line, in range [0, 100].", example = "50.0") @DecimalMin("0.0") @DecimalMax("100.0") double percent,

            @Schema(description = "Selector that chooses candidate items (the N cheapest among these will be discounted).") @NotNull @Valid ItemSelector selector,

            @Schema(description = "Number of cheapest lines to discount.", example = "1") @Positive int nCheapest,

            @Schema(description = "Optional maximum discount in cents per line.", example = "1000", nullable = true) @PositiveOrZero Integer capPerLineCents,

            @Schema(description = "Optional maximum total discount in cents for this action.", example = "5000", nullable = true) @PositiveOrZero Integer capTotalCents)
            implements Action {
        @Override
        public int apply(PricingContext ctx) {
            double pct = Math.max(0.0, percent);

            // Build (lineTotal, item) pairs, cheapest first by LINE TOTAL.
            var cheapest = ctx.match(selector)
                    .map(it -> new Object() {
                        final long lineTotal = Math.round((double) it.unitPriceCents() * it.quantity());
                    })
                    .filter(o -> o.lineTotal > 0)
                    .sorted(Comparator.comparingLong(o -> o.lineTotal))
                    .limit(Math.max(0, nCheapest))
                    .toList();

            long running = 0L;
            for (var o : cheapest) {
                long raw = Math.round(o.lineTotal * (pct / 100.0));
                long d = Math.min(raw, o.lineTotal); // never exceed line total
                if (capPerLineCents != null)
                    d = Math.min(d, Math.max(0, capPerLineCents));
                running += d;
                if (capTotalCents != null && running >= capTotalCents) {
                    running = Math.max(0, capTotalCents);
                    break;
                }
            }
            return clampNonNegativeInt(running);
        }
    }

    @Schema(name = "ActionNForMInSelector", description = "N-for-M deal inside a selector (e.g. 3-for-2, 2-for-1) based on cheapest units.")
    public record NForMInSelector(
            @Schema(description = "Total units in the group (e.g. 3 in a 3-for-2 deal).", example = "3") @Positive int n,

            @Schema(description = "Number of units to pay for within each group (must be < n, e.g. 2 in 3-for-2).", example = "2") @Positive int m,

            @Schema(description = "Selector that chooses which items participate in the N-for-M deal.") @NotNull @Valid ItemSelector selector,

            @Schema(description = "Optional maximum total discount in cents for this action.", example = "10000", nullable = true) @PositiveOrZero Integer capTotalCents)
            implements Action {

        @AssertTrue(message = "m must be < n")
        public boolean ratioValid() {
            return m < n;
        }

        @Override
        public int apply(PricingContext ctx) {
            if (n <= 0 || m <= 0 || m >= n)
                return 0;

            int freePerGroup = n - m;

            // Aggregate units per unit price (cents), using whole units (floor)
            int totalUnits = ctx.wholeUnitsFor(selector);
            if (totalUnits < n)
                return 0;

            long freebies = (totalUnits / n) * (long) freePerGroup;
            if (freebies <= 0)
                return 0;

            // Consume the cheapest units first
            var entries = new ArrayList<Map.Entry<Integer, Integer>>(
                    ctx.unitPriceBucketsFor(selector).entrySet());
            entries.sort(java.util.Map.Entry.comparingByKey()); // cheapest first
            long running = 0L;
            for (var e : entries) {
                if (freebies <= 0)
                    break;
                int unitPrice = e.getKey();
                int available = e.getValue();
                int take = (int) Math.min(freebies, (long) available);
                running += (long) unitPrice * take;
                freebies -= take;

                if (capTotalCents != null && running >= capTotalCents) {
                    running = Math.max(0, capTotalCents);
                    break;
                }
            }
            return clampNonNegativeInt(running);
        }
    }

    @Schema(name = "ActionBuyXGetY", description = "Buy-X-get-Y-free deal between a qualifier selector and a reward selector.")
    public record BuyXGetY(
            @Schema(description = "Units of the qualifier needed to unlock rewards per group.", example = "1") @Positive int x, // e.g.,

            @Schema(description = "Number of reward units unlocked per qualifying group.", example = "1") @Positive int y, // gives

            @Schema(description = "Selector that identifies qualifying items (e.g. sandwiches).") @NotNull @Valid ItemSelector qualifier, // sandwiches

            @Schema(description = "Selector that identifies reward items (e.g. coffees).") @NotNull @Valid ItemSelector reward, // coffees

            @Schema(description = "Optional maximum total discount in cents for this action.", example = "8000", nullable = true) @PositiveOrZero Integer capTotalCents)
            implements Action {

        @Override
        public int apply(PricingContext ctx) {
            int qualUnits = ctx.wholeUnitsFor(qualifier);
            if (qualUnits < x)
                return 0;

            int rewardUnits = ctx.wholeUnitsFor(reward);
            if (rewardUnits <= 0)
                return 0;

            long freebies = Math.min(rewardUnits, (qualUnits / x) * (long) y);
            if (freebies <= 0)
                return 0;

            // Cheapest reward units go free
            var entries = new ArrayList<Map.Entry<Integer, Integer>>(
                    ctx.unitPriceBucketsFor(reward).entrySet());
            entries.sort(Map.Entry.comparingByKey()); // cheapest reward units first

            long running = 0L;
            for (var e : entries) {
                if (freebies <= 0)
                    break;
                int unitPrice = e.getKey();
                int available = e.getValue();
                int take = (int) Math.min(freebies, (long) available);
                running += (long) unitPrice * take;
                freebies -= take;

                if (capTotalCents != null && running >= capTotalCents) {
                    running = Math.max(0, capTotalCents);
                    break;
                }
            }
            return clampNonNegativeInt(running);
        }
    }

    // ===== Shared helpers =====

    static int clampNonNegativeInt(long v) {
        if (v <= 0)
            return 0;
        return v > Integer.MAX_VALUE ? Integer.MAX_VALUE : (int) v;
    }

    /**
     * Accepts a category specified as a numeric id string or a name; resolves to id
     * via PricingContext.
     */
    private static long resolveCategoryIdFlexible(PricingContext ctx, String scopeCategory) {
        Long byId = tryParseLong(scopeCategory);
        if (byId != null)
            return byId;
        return ctx.resolveCategoryId(CategoryKey.byName(scopeCategory));
    }

    private static Long tryParseLong(String s) {
        if (s == null)
            return null;
        try {
            return Long.parseLong(s.trim());
        } catch (NumberFormatException ignored) {
            return null;
        }
    }
}

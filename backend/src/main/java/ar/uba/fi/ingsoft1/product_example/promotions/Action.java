package ar.uba.fi.ingsoft1.product_example.promotions;

import java.util.Comparator;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.DecimalMax;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "op")
@JsonSubTypes({
        @JsonSubTypes.Type(value = Action.PercentOff.class, name = "percentOff"),
        @JsonSubTypes.Type(value = Action.FixedOff.class, name = "fixedOff"),
        @JsonSubTypes.Type(value = Action.PercentOffOnItems.class, name = "percentOffOnItems"),
        @JsonSubTypes.Type(value = Action.FixedOffOnItems.class, name = "fixedOffOnItems"),
        @JsonSubTypes.Type(value = Action.PercentOffCheapestInSelector.class, name = "percentOffCheapestInSelector"),
})
public sealed interface Action
        permits Action.PercentOff,
        Action.FixedOff,
        Action.PercentOffOnItems,
        Action.FixedOffOnItems, Action.PercentOffCheapestInSelector {

    /** Return discount in cents (non-negative). */
    int apply(PricingContext ctx);

    /** Percent off the whole cart, or just a single category (by id or name). */
    public record PercentOff(
            @DecimalMin(value = "0.0") @DecimalMax("100.0") double percent,
            String scopeCategory,
            @PositiveOrZero Integer capCents) implements Action {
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
    public record FixedOff(@PositiveOrZero int amountCents,
            String scopeCategory,
            @PositiveOrZero Integer capCents) implements Action {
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

    public record PercentOffOnItems(
            @DecimalMin("0.0") @DecimalMax("100.0") double percent,
            @NotNull @Valid ItemSelector selector,
            @PositiveOrZero Integer capPerLineCents,
            @PositiveOrZero Integer capTotalCents) implements Action {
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

    public record FixedOffOnItems(
            @PositiveOrZero int offPerLineCents,
            @NotNull @Valid ItemSelector selector,
            boolean perUnit,
            @PositiveOrZero Integer capTotalCents) implements Action {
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
    public record PercentOffCheapestInSelector(
            @DecimalMin("0.0") @DecimalMax("100.0") double percent,
            @NotNull @Valid ItemSelector selector,
            @Positive int nCheapest,
            @PositiveOrZero Integer capPerLineCents,
            @PositiveOrZero Integer capTotalCents) implements Action {
        @Override
        public int apply(PricingContext ctx) {
            double pct = Math.max(0.0, percent);

            // Build (lineTotal, item) pairs, cheapest first by LINE TOTAL.
            var cheapest = ctx.match(selector)
                    .map(it -> new Object() {
                        final CartItemView item = it;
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

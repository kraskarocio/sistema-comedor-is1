package ar.uba.fi.ingsoft1.product_example.promotions;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "op")
@JsonSubTypes({
        @JsonSubTypes.Type(value = Action.PercentOff.class, name = "percentOff"),
        @JsonSubTypes.Type(value = Action.FixedOff.class, name = "fixedOff")
})
public sealed interface Action
        permits Action.PercentOff, Action.FixedOff {

    /** Return discount in cents (non-negative). */
    int apply(PricingContext ctx);

    // ---- Subtypes (nested records keep one-public-type-per-file tidy) ----

    public record PercentOff(double percent, String scopeCategory, Integer capCents) implements Action {
        @Override
        public int apply(PricingContext ctx) {
            int base = (scopeCategory == null) ? ctx.cartSubtotalCents()
                    : ctx.subtotalForCategory(scopeCategory);
            int d = (int) Math.floor(base * (percent / 100.0));
            if (capCents != null)
                d = Math.min(d, capCents);
            return Math.max(0, Math.min(d, ctx.cartSubtotalCents()));
        }
    }

    public record FixedOff(int amountCents, String scopeCategory, Integer capCents) implements Action {
        @Override
        public int apply(PricingContext ctx) {
            int base = (scopeCategory == null) ? ctx.cartSubtotalCents()
                    : ctx.subtotalForCategory(scopeCategory);
            int d = Math.min(amountCents, base);
            if (capCents != null)
                d = Math.min(d, capCents);
            return Math.max(0, d);
        }
    }
}

package ar.uba.fi.ingsoft1.product_example.fixtures;

import static org.mockito.Mockito.*;

import java.util.Map;
import java.util.stream.Stream;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.PricingContext;

public class PricingContextFixture {

    public static PricingContext ctxWithCart(int subtotal) {
        PricingContext ctx = mock(PricingContext.class);
        when(ctx.cartSubtotalCents()).thenReturn(subtotal);
        when(ctx.subtotalForCategoryId(anyLong())).thenReturn(subtotal);
        return ctx;
    }

    public static PricingContext ctxWithItems(Stream<CartItemView> items) {
        PricingContext ctx = mock(PricingContext.class);
        when(ctx.match(any())).thenReturn(items);
        return ctx;
    }

    public static PricingContext ctxWithUnitBuckets(Map<Integer, Integer> buckets) {
        PricingContext ctx = mock(PricingContext.class);
        when(ctx.unitPriceBucketsFor(any())).thenReturn(buckets);
        return ctx;
    }
}

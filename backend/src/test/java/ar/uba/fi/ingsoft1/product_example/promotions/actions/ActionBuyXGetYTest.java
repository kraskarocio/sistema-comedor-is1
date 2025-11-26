package ar.uba.fi.ingsoft1.product_example.promotions.actions;

import ar.uba.fi.ingsoft1.product_example.promotions.Action;
import ar.uba.fi.ingsoft1.product_example.promotions.ItemSelector;
import ar.uba.fi.ingsoft1.product_example.promotions.PricingContext;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Map;

import org.junit.jupiter.api.Test;

public class ActionBuyXGetYTest {

    @Test
    void buyXgetY_basic() {
        var qual = new ItemSelector.Any();
        var reward = new ItemSelector.Any();

        var item = mock(CartItemView.class);
        when(item.unitPriceCents()).thenReturn(100);
        when(item.quantity()).thenReturn(1.0);

        var ctx = mock(PricingContext.class);
        when(ctx.wholeUnitsFor(qual)).thenReturn(1);
        when(ctx.wholeUnitsFor(reward)).thenReturn(1);
        when(ctx.unitPriceBucketsFor(reward)).thenReturn(Map.of(100, 1));

        var action = new Action.BuyXGetY(1, 1, qual, reward, null);

        assertEquals(100, action.apply(ctx));
    }

		@Test
		void buyXgetY_notEnoughQualifiers_returnsZero() {
				var qual = new ItemSelector.Any();
				var reward = new ItemSelector.Any();

				var ctx = mock(PricingContext.class);

				when(ctx.wholeUnitsFor(argThat(selector -> selector == qual))).thenReturn(0);
				when(ctx.wholeUnitsFor(argThat(selector -> selector == reward))).thenReturn(1);

				when(ctx.unitPriceBucketsFor(argThat(selector -> selector == reward))).thenReturn(Map.of(100, 1));

				var action = new Action.BuyXGetY(1, 1, qual, reward, null);

				assertEquals(0, action.apply(ctx));
		}

    @Test
    void buyXgetY_noRewards_returnsZero() {
        var qual = new ItemSelector.Any();
        var reward = new ItemSelector.Any();

        var ctx = mock(PricingContext.class);
        when(ctx.wholeUnitsFor(qual)).thenReturn(3);
        when(ctx.wholeUnitsFor(reward)).thenReturn(0);
        when(ctx.unitPriceBucketsFor(reward)).thenReturn(Map.of());

        var action = new Action.BuyXGetY(1, 1, qual, reward, null);

        assertEquals(0, action.apply(ctx));
    }

    @Test
    void buyXgetY_multipleBuckets_cheapestFirst() {
        var qual = new ItemSelector.Any();
        var reward = new ItemSelector.Any();

        var ctx = mock(PricingContext.class);
        when(ctx.wholeUnitsFor(qual)).thenReturn(3);
        when(ctx.wholeUnitsFor(reward)).thenReturn(3);
        when(ctx.unitPriceBucketsFor(reward)).thenReturn(Map.of(
                100, 1,
                200, 2
        ));

        var action = new Action.BuyXGetY(1, 3, qual, reward, null);

        assertEquals(500, action.apply(ctx));
    }

    @Test
    void buyXgetY_withCapTotal() {
        var qual = new ItemSelector.Any();
        var reward = new ItemSelector.Any();

        var ctx = mock(PricingContext.class);
        when(ctx.wholeUnitsFor(qual)).thenReturn(3);
        when(ctx.wholeUnitsFor(reward)).thenReturn(4);
        when(ctx.unitPriceBucketsFor(reward)).thenReturn(Map.of(
                100, 2,
                200, 2
        ));

        var action = new Action.BuyXGetY(1, 4, qual, reward, 300);

        assertEquals(300, action.apply(ctx));
    }

    @Test
    void buyXgetY_freebiesLimitedByRewardUnits() {
        var qual = new ItemSelector.Any();
        var reward = new ItemSelector.Any();

        var ctx = mock(PricingContext.class);
        when(ctx.wholeUnitsFor(qual)).thenReturn(5);
        when(ctx.wholeUnitsFor(reward)).thenReturn(2);
        when(ctx.unitPriceBucketsFor(reward)).thenReturn(Map.of(
                100, 1,
                200, 1
        ));

        var action = new Action.BuyXGetY(2, 2, qual, reward, null);

        assertEquals(300, action.apply(ctx));
    }
}

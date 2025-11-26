package ar.uba.fi.ingsoft1.product_example.promotions.actions;

import ar.uba.fi.ingsoft1.product_example.promotions.Action;
import ar.uba.fi.ingsoft1.product_example.promotions.ItemSelector;
import ar.uba.fi.ingsoft1.product_example.fixtures.PricingContextFixture;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.stream.Stream;

import java.util.Map;

import org.junit.jupiter.api.Test;

public class ActionNForMInSelectorTest {

    @Test
    void nForM_basic() {
        var selector = new ItemSelector.Any();
				CartItemView item = mock(CartItemView.class);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));

        when(ctx.wholeUnitsFor(selector)).thenReturn(6);
        when(ctx.unitPriceBucketsFor(selector)).thenReturn(Map.of(100, 6));

        var action = new Action.NForMInSelector(3, 2, selector, null);

        assertEquals(200, action.apply(ctx));
    }

		@Test
		void nForM_ratioValidTest() {
				var action = new Action.NForMInSelector(3, 2, new ItemSelector.Any(), null);
				assertTrue(action.ratioValid());

				var invalid = new Action.NForMInSelector(3, 3, new ItemSelector.Any(), null);
				assertFalse(invalid.ratioValid());
		}

		@Test
		void nForM_earlyReturnInvalidParams() {
				var selector = new ItemSelector.Any();
				var ctx = PricingContextFixture.ctxWithItems(Stream.empty());

				assertEquals(0, new Action.NForMInSelector(0, 2, selector, null).apply(ctx));
				assertEquals(0, new Action.NForMInSelector(3, 0, selector, null).apply(ctx));
				assertEquals(0, new Action.NForMInSelector(3, 3, selector, null).apply(ctx));
		}

		@Test
		void nForM_totalUnitsLessThanN() {
				var selector = new ItemSelector.Any();
				var ctx = PricingContextFixture.ctxWithItems(Stream.empty());
				when(ctx.wholeUnitsFor(selector)).thenReturn(2);
				var action = new Action.NForMInSelector(3, 2, selector, null);

				assertEquals(0, action.apply(ctx));
		}

		@Test
		void nForM_freebiesZero() {
				var selector = new ItemSelector.Any();
				var ctx = PricingContextFixture.ctxWithItems(Stream.empty());
				when(ctx.wholeUnitsFor(selector)).thenReturn(3);
				var action = new Action.NForMInSelector(3, 3, selector, null);

				assertEquals(0, action.apply(ctx));
		}

		@Test
		void nForM_capTotalLimitsRunning() {
				var selector = new ItemSelector.Any();
				var item = mock(CartItemView.class);
				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));
				when(ctx.wholeUnitsFor(selector)).thenReturn(6);
				when(ctx.unitPriceBucketsFor(selector)).thenReturn(Map.of(100, 6));

				var action = new Action.NForMInSelector(3, 2, selector, 150);
				assertEquals(150, action.apply(ctx));
		}

		@Test
		void nForM_multipleBuckets() {
				var selector = new ItemSelector.Any();
				var ctx = PricingContextFixture.ctxWithItems(Stream.empty());
				when(ctx.wholeUnitsFor(selector)).thenReturn(6);
				when(ctx.unitPriceBucketsFor(selector)).thenReturn(Map.of(50, 2, 100, 4));

				var action = new Action.NForMInSelector(3, 2, selector, null);
				assertEquals(100, action.apply(ctx));
		}
}

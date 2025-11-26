package ar.uba.fi.ingsoft1.product_example.promotions.actions;

import ar.uba.fi.ingsoft1.product_example.promotions.Action;
import ar.uba.fi.ingsoft1.product_example.promotions.ItemSelector;
import ar.uba.fi.ingsoft1.product_example.fixtures.PricingContextFixture;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.stream.Stream;

import org.junit.jupiter.api.Test;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;

public class ActionPercentOffCheapestInSelectorTest {

    @Test
    void percentOffCheapest_basic() {
        CartItemView a = mock(CartItemView.class);
        when(a.unitPriceCents()).thenReturn(500);
        when(a.quantity()).thenReturn(1.0);

        CartItemView b = mock(CartItemView.class);
        when(b.unitPriceCents()).thenReturn(1000);
        when(b.quantity()).thenReturn(1.0);

        var ctx = PricingContextFixture.ctxWithItems(Stream.of(a, b));

        var action = new Action.PercentOffCheapestInSelector(50.0, new ItemSelector.Any(), 1, null, null);

        assertEquals(250, action.apply(ctx));
    }

		@Test
		void percentOffCheapest_skipZeroLine() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(0);
				when(item.quantity()).thenReturn(5.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));
				var action = new Action.PercentOffCheapestInSelector(50, new ItemSelector.Any(), 1, null, null);

				assertEquals(0, action.apply(ctx));
		}

		@Test
		void percentOffCheapest_negativePercentBecomesZero() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(500);
				when(item.quantity()).thenReturn(1.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));
				var action = new Action.PercentOffCheapestInSelector(-10, new ItemSelector.Any(), 1, null, null);

				assertEquals(0, action.apply(ctx));
		}

		@Test
		void percentOffCheapest_capPerLine() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(500);
				when(item.quantity()).thenReturn(1.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));
				var action = new Action.PercentOffCheapestInSelector(50, new ItemSelector.Any(), 1, 200, null);

				assertEquals(200, action.apply(ctx));
		}

		@Test
		void percentOffCheapest_capTotalStopsLoop() {
				CartItemView i1 = mock(CartItemView.class);
				when(i1.unitPriceCents()).thenReturn(300);
				when(i1.quantity()).thenReturn(1.0);

				CartItemView i2 = mock(CartItemView.class);
				when(i2.unitPriceCents()).thenReturn(400);
				when(i2.quantity()).thenReturn(1.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(i1, i2));
				var action = new Action.PercentOffCheapestInSelector(50, new ItemSelector.Any(), 2, null, 200);

				assertEquals(200, action.apply(ctx));
		}

		@Test
		void percentOffCheapest_nCheapestExceedsItems() {
				CartItemView a = mock(CartItemView.class);
				when(a.unitPriceCents()).thenReturn(100);
				when(a.quantity()).thenReturn(1.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(a));
				var action = new Action.PercentOffCheapestInSelector(50, new ItemSelector.Any(), 5, null, null);

				assertEquals(50, action.apply(ctx));
		}

		@Test
		void percentOffCheapest_rawExceedsLineTotal() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(100);
				when(item.quantity()).thenReturn(1.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));
				var action = new Action.PercentOffCheapestInSelector(200, new ItemSelector.Any(), 1, null, null);

				assertEquals(100, action.apply(ctx));
		}
}

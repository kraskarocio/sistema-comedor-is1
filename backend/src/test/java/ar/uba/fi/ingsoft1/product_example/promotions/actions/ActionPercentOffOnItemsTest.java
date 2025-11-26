package ar.uba.fi.ingsoft1.product_example.promotions.actions;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import ar.uba.fi.ingsoft1.product_example.promotions.Action;
import ar.uba.fi.ingsoft1.product_example.promotions.ItemSelector;
import ar.uba.fi.ingsoft1.product_example.fixtures.PricingContextFixture;

import java.util.stream.Stream;

import org.junit.jupiter.api.Test;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;

public class ActionPercentOffOnItemsTest {

    @Test
    void percentOffItems_basic() {
        CartItemView item = mock(CartItemView.class);
        when(item.unitPriceCents()).thenReturn(1000);
        when(item.quantity()).thenReturn(1.0);

        var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));
				var selector = new ItemSelector.Any();

        var action = new Action.PercentOffOnItems(10.0, selector, null, null);
        assertEquals(100, action.apply(ctx));
    }

		@Test
		void percentOffItems_skipWhenLineBaseZero() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(0);
				when(item.quantity()).thenReturn(5.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));
				var action = new Action.PercentOffOnItems(10.0, new ItemSelector.Any(), null, null);

				assertEquals(0, action.apply(ctx));
		}

		@Test
		void percentOffItems_capPerLine() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(1000);
				when(item.quantity()).thenReturn(1.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));
				var action = new Action.PercentOffOnItems(50.0, new ItemSelector.Any(), 300, null);

				assertEquals(300, action.apply(ctx));
		}

		@Test
		void percentOffItems_capTotalStopsLoop() {
				CartItemView i1 = mock(CartItemView.class);
				when(i1.unitPriceCents()).thenReturn(1000);
				when(i1.quantity()).thenReturn(1.0);

				CartItemView i2 = mock(CartItemView.class);
				when(i2.unitPriceCents()).thenReturn(1000);
				when(i2.quantity()).thenReturn(1.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(i1, i2));
				var action = new Action.PercentOffOnItems(50.0, new ItemSelector.Any(), null, 400);

				assertEquals(400, action.apply(ctx));
		}

		@Test
		void percentOffItems_negativePercentBecomesZero() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(1000);
				when(item.quantity()).thenReturn(1.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));
				var action = new Action.PercentOffOnItems(-10.0, new ItemSelector.Any(), null, null);

				assertEquals(0, action.apply(ctx));
		}

		@Test
		void percentOffItems_over100PercentLimitedByLineBase() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(1000);
				when(item.quantity()).thenReturn(1.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));
				var action = new Action.PercentOffOnItems(200.0, new ItemSelector.Any(), null, null);

				assertEquals(1000, action.apply(ctx));
		}
}

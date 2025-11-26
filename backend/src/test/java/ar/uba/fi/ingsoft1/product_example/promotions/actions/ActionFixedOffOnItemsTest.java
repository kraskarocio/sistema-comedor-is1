package ar.uba.fi.ingsoft1.product_example.promotions.actions;

import ar.uba.fi.ingsoft1.product_example.promotions.Action;
import ar.uba.fi.ingsoft1.product_example.promotions.ItemSelector;
import ar.uba.fi.ingsoft1.product_example.fixtures.PricingContextFixture;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.stream.Stream;

import org.junit.jupiter.api.Test;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;

public class ActionFixedOffOnItemsTest {

    @Test
    void fixedOffOnItems_basic() {
        CartItemView item = mock(CartItemView.class);
        when(item.unitPriceCents()).thenReturn(1000);
        when(item.quantity()).thenReturn(1.0);

        var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));

        var action = new Action.FixedOffOnItems(200, new ItemSelector.Any(), false, null);
        assertEquals(200, action.apply(ctx));
    }

		@Test
		void fixedOffOnItems_negativeOffBecomesZero() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(1000);
				when(item.quantity()).thenReturn(1.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));

				var action = new Action.FixedOffOnItems(-50, new ItemSelector.Any(), false, null);
				assertEquals(0, action.apply(ctx));
		}

		@Test
		void fixedOffOnItems_perUnitTrue() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(1000);
				when(item.quantity()).thenReturn(3.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));

				var action = new Action.FixedOffOnItems(200, new ItemSelector.Any(), true, null);
				assertEquals(600, action.apply(ctx));
		}

		@Test
		void fixedOffOnItems_rawExceedsLineBase() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(100);
				when(item.quantity()).thenReturn(2.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));

				var action = new Action.FixedOffOnItems(200, new ItemSelector.Any(), true, null);
				assertEquals(200, action.apply(ctx));
		}

		@Test
		void fixedOffOnItems_capTotalStopsLoop() {
				CartItemView i1 = mock(CartItemView.class);
				when(i1.unitPriceCents()).thenReturn(500);
				when(i1.quantity()).thenReturn(1.0);

				CartItemView i2 = mock(CartItemView.class);
				when(i2.unitPriceCents()).thenReturn(500);
				when(i2.quantity()).thenReturn(1.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(i1, i2));

				var action = new Action.FixedOffOnItems(400, new ItemSelector.Any(), false, 500);
				assertEquals(500, action.apply(ctx));
		}

		@Test
		void fixedOffOnItems_lineBaseZero() {
				CartItemView item = mock(CartItemView.class);
				when(item.unitPriceCents()).thenReturn(0);
				when(item.quantity()).thenReturn(3.0);

				var ctx = PricingContextFixture.ctxWithItems(Stream.of(item));

				var action = new Action.FixedOffOnItems(200, new ItemSelector.Any(), true, null);
				assertEquals(0, action.apply(ctx));
		}
}

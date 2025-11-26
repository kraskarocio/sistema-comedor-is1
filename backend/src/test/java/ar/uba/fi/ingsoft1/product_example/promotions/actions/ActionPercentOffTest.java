package ar.uba.fi.ingsoft1.product_example.promotions.actions;

import ar.uba.fi.ingsoft1.product_example.promotions.Action;
import ar.uba.fi.ingsoft1.product_example.fixtures.PricingContextFixture;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

public class ActionPercentOffTest {

    @Test
    void percentOff_basic() {
        var action = new Action.PercentOff(10.0, null, null);
        var ctx = PricingContextFixture.ctxWithCart(1000);

        int d = action.apply(ctx);
        assertEquals(100, d);
    }

    @Test
    void percentOff_cap_applied() {
        var action = new Action.PercentOff(50.0, null, 100);
        var ctx = PricingContextFixture.ctxWithCart(1000);

        int d = action.apply(ctx);
        assertEquals(100, d);
    }

    @Test
    void percentOff_never_exceeds_cart() {
        var action = new Action.PercentOff(200.0, null, null);
        var ctx = PricingContextFixture.ctxWithCart(1000);

        int d = action.apply(ctx);
        assertEquals(1000, d);
    }
}

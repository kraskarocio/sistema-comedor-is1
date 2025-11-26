package ar.uba.fi.ingsoft1.product_example.promotions.actions;

import ar.uba.fi.ingsoft1.product_example.promotions.Action;
import ar.uba.fi.ingsoft1.product_example.fixtures.PricingContextFixture;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

public class ActionFixedOffTest {

    @Test
    void fixedOff_basic() {
        var action = new Action.FixedOff(300, null, null);
        var ctx = PricingContextFixture.ctxWithCart(1000);
        assertEquals(300, action.apply(ctx));
    }

    @Test
    void fixedOff_cannot_exceed_base() {
        var action = new Action.FixedOff(2000, null, null);
        var ctx = PricingContextFixture.ctxWithCart(1000);
        assertEquals(1000, action.apply(ctx));
    }

    @Test
    void fixedOff_cap_applied() {
        var action = new Action.FixedOff(500, null, 100);
        var ctx = PricingContextFixture.ctxWithCart(1000);
        assertEquals(100, action.apply(ctx));
    }
}

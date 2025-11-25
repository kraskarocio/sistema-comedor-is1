package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.promotions.Expr;

import java.util.Set;

public class ExprFixture {
    public static Expr alwaysTrue() {
        return new Expr.DayOfWeekIn(Set.of(1,2,3,4,5,6,7));
    }
}

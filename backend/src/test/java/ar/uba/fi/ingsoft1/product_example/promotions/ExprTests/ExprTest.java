package ar.uba.fi.ingsoft1.product_example.promotions.ExprTests;
import ar.uba.fi.ingsoft1.product_example.promotions.*;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import org.junit.jupiter.api.Test;
import ar.uba.fi.ingsoft1.product_example.promotions.PromoContext;
import ar.uba.fi.ingsoft1.product_example.fixtures.*;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class ExprTest {

		private PromoContext makeContext(CartItemView item) {
				return new PromoContext(
						OffsetDateTime.now(),
						Set.of(),
						List.of(item),
						ck -> {
								if (ck.name() == null) return null;
								switch (ck.name()) {
										case "Snacks": return 42L;
										default: return null;
								}
						}
				);
		}

    @Test
    void exprContains_EvalTrueAndFalse() {
        CartItemView item = CartItemFixture.cartItem(100, Set.of(42L));
        PromoContext ctx = makeContext(item);

        Expr.Contains byId = new Expr.Contains("cart.categories", "42");
        assertTrue(byId.eval(ctx));

        Expr.Contains byName = new Expr.Contains("cart.categories", "Snacks");
        assertTrue(byName.eval(ctx));

        Expr.Contains fail = new Expr.Contains("cart.categories", "99");
        assertFalse(fail.eval(ctx));
    }

    @Test
    void exprGe_Eval() {
        CartItemView item = CartItemFixture.cartItem(100, Set.of(1L));
        PromoContext ctx = makeContext(item);

        Expr.Ge gePass = new Expr.Ge("cart.subtotal", 100);
        Expr.Ge geFail = new Expr.Ge("cart.subtotal", 250);

        assertTrue(gePass.eval(ctx));
        assertFalse(geFail.eval(ctx));
    }

    @Test
    void exprAndOrNot_Eval() {
        CartItemView item = CartItemFixture.cartItem(100, Set.of(42L));
        PromoContext ctx = makeContext(item);

        Expr.Contains cTrue = new Expr.Contains("cart.categories", "42");
        Expr.Contains cFalse = new Expr.Contains("cart.categories", "99");

        Expr.And andTrue = new Expr.And(List.of(cTrue, cTrue));
        Expr.And andFalse = new Expr.And(List.of(cTrue, cFalse));
        assertTrue(andTrue.eval(ctx));
        assertFalse(andFalse.eval(ctx));

        Expr.Or orTrue = new Expr.Or(List.of(cFalse, cTrue));
        Expr.Or orFalse = new Expr.Or(List.of(cFalse, cFalse));
        assertTrue(orTrue.eval(ctx));
        assertFalse(orFalse.eval(ctx));

        Expr.Not notTrue = new Expr.Not(cFalse);
        Expr.Not notFalse = new Expr.Not(cTrue);
        assertTrue(notTrue.eval(ctx));
        assertFalse(notFalse.eval(ctx));
    }

    @Test
    void exprContains_TryParseLong() throws Exception {
        CartItemView item = CartItemFixture.cartItem(100, Set.of(42L));
        PromoContext ctx = makeContext(item);

        Expr.Contains numeric = new Expr.Contains("cart.categories", "42");
        assertTrue(numeric.eval(ctx));

        Expr.Contains invalid = new Expr.Contains("cart.categories", "abc");
        assertFalse(invalid.eval(ctx));
    }

		@Test
		void timeOfDayBetween_EvalTrue() {
				OffsetDateTime fixedNow = OffsetDateTime.parse("2024-01-01T10:30:00Z");

				CartItemView item = CartItemFixture.cartItem(100, Set.of(42L));

				PromoContext ctx = new PromoContext(
								fixedNow,
								Set.of(),
								List.of(item),
								ck -> null
				);

				Expr.TimeOfDayBetween expr =
								new Expr.TimeOfDayBetween("09:00", "12:00");

				assertTrue(expr.eval(ctx));
		}

		@Test
		void timeOfDayBetween_EvalFalse_BeforeRange() {
				OffsetDateTime fixedNow = OffsetDateTime.parse("2024-01-01T08:00:00Z");

				CartItemView item = CartItemFixture.cartItem(100, Set.of(42L));
				PromoContext ctx = new PromoContext(fixedNow, Set.of(), List.of(item), ck -> null);

				Expr.TimeOfDayBetween expr =
								new Expr.TimeOfDayBetween("09:00", "12:00");

				assertFalse(expr.eval(ctx));
		}

		@Test
		void timeOfDayBetween_EvalFalse_AfterRange() {
				OffsetDateTime fixedNow = OffsetDateTime.parse("2024-01-01T15:00:00Z");

				CartItemView item = CartItemFixture.cartItem(100, Set.of(42L));
				PromoContext ctx = new PromoContext(fixedNow, Set.of(), List.of(item), ck -> null);

				Expr.TimeOfDayBetween expr =
								new Expr.TimeOfDayBetween("09:00", "12:00");

				assertFalse(expr.eval(ctx));
		}

		@Test
		void timeOfDayBetween_InvalidRange_ReturnsFalse() {
				// Rango invertido: start > end
				OffsetDateTime fixedNow = OffsetDateTime.parse("2024-01-01T10:00:00Z");

				CartItemView item = CartItemFixture.cartItem(100, Set.of(42L));
				PromoContext ctx = new PromoContext(fixedNow, Set.of(), List.of(item), ck -> null);

				Expr.TimeOfDayBetween expr =
								new Expr.TimeOfDayBetween("17:00", "09:00"); // inválido

				assertFalse(expr.eval(ctx));
		}

		@Test
		void timeOfDayBetween_Constructor_LoadsTimesCorrectly() {
				Expr.TimeOfDayBetween expr =
								new Expr.TimeOfDayBetween("08:15", "23:45");

				assertNotNull(expr);
		}
}

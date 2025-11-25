package ar.uba.fi.ingsoft1.product_example.promotion;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;
import ar.uba.fi.ingsoft1.product_example.promotions.*;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PricingContextTest {

    private CartItemView item(long refId, CartItemView.ItemType type,
                              double qty, int unitCents, Long... cats) {
        return new CartItemView(refId, "X", type, qty, unitCents, Set.of(cats));
    }

    @Test
    void items_returnsCopy() {
        var resolver = mock(Function.class);
        var i1 = item(1, CartItemView.ItemType.PRODUCT, 1, 100);
        var ctx = new PricingContext(List.of(i1), resolver);

        assertEquals(1, ctx.items().size());
        assertNotSame(ctx.items(), ctx.items());
    }

    // -----------------------------------------------------------
    // match()
    // -----------------------------------------------------------

    @Test
    void match_any_returnsAllItems() {
        var resolver = mock(Function.class);

        var a = item(1, CartItemView.ItemType.PRODUCT, 1, 100);
        var b = item(2, CartItemView.ItemType.COMBO, 1, 200);

        var ctx = new PricingContext(List.of(a, b), resolver);
        assertEquals(2, ctx.match(new ItemSelector.Any()).count());
    }

    @Test
    void match_productId_filtersCorrectly() {
        var resolver = mock(Function.class);

        var a = item(1, CartItemView.ItemType.PRODUCT, 1, 100);
        var b = item(2, CartItemView.ItemType.PRODUCT, 1, 200);
        var c = item(3, CartItemView.ItemType.COMBO, 1, 300);

        var ctx = new PricingContext(List.of(a, b, c), resolver);

        var out = ctx.match(new ItemSelector.ProductId(2)).toList();
        assertEquals(1, out.size());
        assertEquals(2, out.get(0).referenceId());
    }

    @Test
    void match_comboId_filtersCorrectly() {
        var resolver = mock(Function.class);

        var a = item(1, CartItemView.ItemType.COMBO, 1, 100);
        var b = item(2, CartItemView.ItemType.PRODUCT, 1, 200);

        var ctx = new PricingContext(List.of(a, b), resolver);

        var out = ctx.match(new ItemSelector.ComboId(1)).toList();
        assertEquals(1, out.size());
        assertEquals(1, out.get(0).referenceId());
    }

    @Test
    void match_inCategory_usesResolverAndFilters() {
        var resolver = mock(Function.class);
        when(resolver.apply(any())).thenReturn(99L);

        var a = item(1, CartItemView.ItemType.PRODUCT, 1, 100, 99L);
        var b = item(2, CartItemView.ItemType.PRODUCT, 1, 200, 5L);

        var ctx = new PricingContext(List.of(a, b), resolver);

        var selector = new ItemSelector.InCategory(new CategoryKey(null, "BEBIDAS"));
        var out = ctx.match(selector).toList();

        assertEquals(1, out.size());
        assertEquals(1, out.get(0).referenceId());
    }

    // -----------------------------------------------------------
    // resolveCategoryId()
    // -----------------------------------------------------------

    @Test
    void resolveCategoryId_directId_returnsId() {
        var resolver = mock(Function.class);
        var ctx = new PricingContext(List.of(), resolver);

        assertEquals(10L, ctx.resolveCategoryId(new CategoryKey(10L, null)));
        verifyNoInteractions(resolver);
    }

    @Test
    void resolveCategoryId_resolvesViaResolver() {
        var resolver = mock(Function.class);
        when(resolver.apply(any())).thenReturn(77L);

        var ctx = new PricingContext(List.of(), resolver);

        Long out = ctx.resolveCategoryId(new CategoryKey(null, "BEBIDAS"));
        assertEquals(77L, out);
    }

    @Test
    void resolveCategoryId_throwsWhenUnknown() {
        var resolver = mock(Function.class);
        when(resolver.apply(any())).thenReturn(null);

        var ctx = new PricingContext(List.of(), resolver);

        assertThrows(IllegalArgumentException.class, () ->
                ctx.resolveCategoryId(new CategoryKey(null, "X"))
        );
    }

    // -----------------------------------------------------------
    // wholeUnitsFor()
    // -----------------------------------------------------------

    @Test
    void wholeUnitsFor_sumsFlooredQuantities() {
        var resolver = mock(Function.class);

        var a = item(1, CartItemView.ItemType.PRODUCT, 1.9, 100);
        var b = item(1, CartItemView.ItemType.PRODUCT, 2.4, 100);

        var ctx = new PricingContext(List.of(a, b), resolver);

        int out = ctx.wholeUnitsFor(new ItemSelector.ProductId(1));
        assertEquals(4, out);
    }

    // -----------------------------------------------------------
    // unitPriceBucketsFor()
    // -----------------------------------------------------------

    @Test
    void unitPriceBucketsFor_groupsByUnitPrice() {
        var resolver = mock(Function.class);

        var a = item(1, CartItemView.ItemType.PRODUCT, 2.2, 100);
        var b = item(1, CartItemView.ItemType.PRODUCT, 1.1, 100);
        var c = item(1, CartItemView.ItemType.PRODUCT, 3.0, 200);

        var ctx = new PricingContext(List.of(a, b, c), resolver);

        Map<Integer, Integer> out = ctx.unitPriceBucketsFor(new ItemSelector.ProductId(1));

        assertEquals(2, out.size());
        assertEquals(3, out.get(100)); // (floor 2.2 = 2) + (floor 1.1 = 1)
        assertEquals(3, out.get(200)); // floor 3.0 = 3
    }

    // -----------------------------------------------------------
    // subtotalForCategoryId()
    // -----------------------------------------------------------

    @Test
    void subtotalForCategoryId_sumsMatchingItems() {
        var resolver = mock(Function.class);

        var a = item(1, CartItemView.ItemType.PRODUCT, 2.0, 100, 10L);
        var b = item(2, CartItemView.ItemType.PRODUCT, 1.0, 200, 10L);
        var c = item(3, CartItemView.ItemType.PRODUCT, 5.0, 300, 20L);

        var ctx = new PricingContext(List.of(a, b, c), resolver);

        int subtotal = ctx.subtotalForCategoryId(10L);
        assertEquals( (int)(2*100 + 1*200) , subtotal);
    }

    // -----------------------------------------------------------
    // cartSubtotalCents()
    // -----------------------------------------------------------

    @Test
    void cartSubtotalCents_sumsEverything() {
        var resolver = mock(Function.class);

        var a = item(1, CartItemView.ItemType.PRODUCT, 2.0, 100);
        var b = item(2, CartItemView.ItemType.PRODUCT, 3.0, 50);

        var ctx = new PricingContext(List.of(a, b), resolver);

        assertEquals( (int)(2*100 + 3*50), ctx.cartSubtotalCents());
    }
}

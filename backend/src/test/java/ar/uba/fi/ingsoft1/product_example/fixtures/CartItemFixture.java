package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;

import java.util.Set;

public class CartItemFixture {

    public static CartItemView cartItem(
            int priceCents,
            Set<Long> categoryIds
    ) {
        return new CartItemView(
                1L,
                "Test Product",
                CartItemView.ItemType.PRODUCT,
                1.0,
                priceCents,
                categoryIds
        );
    }
}

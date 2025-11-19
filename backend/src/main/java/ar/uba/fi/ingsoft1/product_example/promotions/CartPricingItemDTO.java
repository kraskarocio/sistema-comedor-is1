package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;

/**
 * Single line in a cart pricing request.
 *
 * referenceId: product/combo id
 * type: PRODUCT or COMBO (same enum as CartItemView.ItemType)
 * quantity: units requested
 */
public record CartPricingItemDTO(
        Long referenceId,
        CartItemView.ItemType type,
        double quantity) {
}

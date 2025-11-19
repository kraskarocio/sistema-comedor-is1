package ar.uba.fi.ingsoft1.product_example.promotions.model;

import java.util.Set;

public record CartItemView(
        long referenceId, // product.id or combo.id
        String name, // product/combo display name
        ItemType type, // PRODUCT | COMBO
        double quantity, // units
        int unitPriceCents, // price used for discount math
        Set<Long> categoryIds // category ids for this item
) {
    public enum ItemType {
        PRODUCT, COMBO
    }
}

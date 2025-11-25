package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Single line in a cart pricing request.
 *
 * referenceId: product/combo id
 * type: PRODUCT or COMBO (same enum as CartItemView.ItemType)
 * quantity: units requested
 */
@Schema(description = "Single line in a cart pricing request.")
public record CartPricingItemDTO(

        @Schema(description = "ID of the referenced product or combo.", example = "42") Long referenceId,

        @Schema(description = "Type of the referenced item in the cart (PRODUCT or COMBO).", example = "PRODUCT") CartItemView.ItemType type,

        @Schema(description = """
                Requested quantity for this item. May be fractional for weight-based products,
                or an integer for unit-based products.
                """, example = "3") double quantity) {
}

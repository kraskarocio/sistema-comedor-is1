package ar.uba.fi.ingsoft1.product_example.promotions;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Request body for pricing a cart.
 * Intended to be built directly from the frontend cart state.
 */
@Schema(description = "Cart snapshot to be priced using active promotions. "
        + "Intended to mirror the cart state in the frontend.")
public record CartPricingRequestDTO(
        @Schema(description = "Optional customer id of the cart owner. If null, promotions based on customer segments won't apply.", example = "42", nullable = true) Long customerId,

        @Schema(description = "Lines/items in the cart to be priced.", requiredMode = Schema.RequiredMode.REQUIRED) List<CartPricingItemDTO> items) {
}

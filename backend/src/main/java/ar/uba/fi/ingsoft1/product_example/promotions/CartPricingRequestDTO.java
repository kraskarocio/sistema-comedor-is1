package ar.uba.fi.ingsoft1.product_example.promotions;

import java.util.List;

/**
 * Request body for pricing a cart.
 * Intended to be built directly from the frontend cart state.
 */
public record CartPricingRequestDTO(
        List<CartPricingItemDTO> items) {
}

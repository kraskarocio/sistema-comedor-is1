package ar.uba.fi.ingsoft1.product_example.productingredient.dto;

import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;

public record ProductIngredientDTO(
        Long productId,
        Long ingredientId,
        Double quantity
) {

    public ProductIngredientDTO(ProductIngredient productIngredient) {
        this(
            productIngredient.getProduct().getId(),
            productIngredient.getIngredient().getId(),
            productIngredient.getQuantity()
        );
    }
}
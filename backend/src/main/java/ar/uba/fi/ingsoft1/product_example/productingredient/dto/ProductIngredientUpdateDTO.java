package ar.uba.fi.ingsoft1.product_example.productingredient.dto;

import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;
import java.util.Optional;

public record ProductIngredientUpdateDTO(
        Optional<Double> quantity
) {
    public ProductIngredient applyTo(ProductIngredient productIngredient) {
        quantity.ifPresent(productIngredient::setQuantity);
        return productIngredient;
    }
}
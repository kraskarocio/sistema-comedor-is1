package ar.uba.fi.ingsoft1.product_example.productingredient.dto;

import lombok.NonNull;
import org.springframework.validation.annotation.Validated;

public record ProductIngredientCreateDTO(
        @Validated @NonNull Long productId,
        @Validated @NonNull Long ingredientId,
        @Validated @NonNull Double quantity
) {
}
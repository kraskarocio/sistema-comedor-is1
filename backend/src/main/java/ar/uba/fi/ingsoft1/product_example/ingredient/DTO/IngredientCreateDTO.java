package ar.uba.fi.ingsoft1.product_example.ingredient.DTO;

import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import lombok.NonNull;
import org.springframework.validation.annotation.Validated;

public record IngredientCreateDTO(
        @Validated @NonNull String name,
        @Validated @NonNull Integer stock
) {
    public Ingredient asIngredient() {
        return new Ingredient(this.name, this.stock);
    }
}

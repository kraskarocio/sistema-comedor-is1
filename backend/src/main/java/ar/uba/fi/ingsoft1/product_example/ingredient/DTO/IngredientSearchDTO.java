package ar.uba.fi.ingsoft1.product_example.ingredient.DTO;

import java.util.Optional;

public record IngredientSearchDTO(
        Optional<String> name
) {
}

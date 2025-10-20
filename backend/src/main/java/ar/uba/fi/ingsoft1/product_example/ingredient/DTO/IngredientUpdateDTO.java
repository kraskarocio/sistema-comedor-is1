package ar.uba.fi.ingsoft1.product_example.ingredient.DTO;

import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;

import java.util.Optional;

public record IngredientUpdateDTO(
        Optional<String> name,
        Optional<Integer> stock
) {
    public Ingredient applyTo(Ingredient ingredient) {
        name.ifPresent(ingredient::setName);
        stock.ifPresent(ingredient::setStock);
        return ingredient;
    }
}

package ar.uba.fi.ingsoft1.product_example.ingredient.DTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;

public record IngredientDTO(
        long id,
        String name,
        int stock
) {
    public IngredientDTO(Ingredient ingredient) {
        this(ingredient.getId(), ingredient.getName(), ingredient.getStock());
    }
}

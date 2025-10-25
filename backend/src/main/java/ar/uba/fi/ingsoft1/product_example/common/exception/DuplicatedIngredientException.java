package ar.uba.fi.ingsoft1.product_example.common.exception;

public class DuplicatedIngredientException extends RuntimeException {
    public DuplicatedIngredientException(Long productId, Long ingredientId) {
        super(String.format("Ingredient with id '%s' is duplicated in product '%s'", ingredientId, productId));
    }
}

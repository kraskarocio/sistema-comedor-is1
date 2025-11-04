package ar.uba.fi.ingsoft1.product_example.common.exception;

public class DuplicatedIngredientException extends RuntimeException {
    public DuplicatedIngredientException(Long productId) {
        super(String.format("Cannot add duplicated ingredient to product with ID '%d'", productId));
    }
}

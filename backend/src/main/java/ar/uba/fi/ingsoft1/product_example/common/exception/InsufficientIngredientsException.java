package ar.uba.fi.ingsoft1.product_example.common.exception;
import java.util.List;

import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;

public class InsufficientIngredientsException extends RuntimeException {
    public InsufficientIngredientsException(List<Ingredient> insufficientIngredients) {
        super("Insufficient ingredients available to fulfill the order: " + insufficientIngredients);
    }
}
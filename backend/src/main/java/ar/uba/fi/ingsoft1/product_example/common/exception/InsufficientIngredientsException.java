package ar.uba.fi.ingsoft1.product_example.common.exception;

public class InsufficientIngredientsException extends RuntimeException {
    public InsufficientIngredientsException() {
        super("Insufficient ingredients available to fulfill the order.");
    }
}
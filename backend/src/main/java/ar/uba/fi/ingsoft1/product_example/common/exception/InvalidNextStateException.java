package ar.uba.fi.ingsoft1.product_example.common.exception;

public class InvalidNextStateException extends RuntimeException {
    public InvalidNextStateException(Long orderId, String currentState) {
        super(String.format("Order with id '%d' cannot advance from current state '%s'", orderId, currentState));
    }
}

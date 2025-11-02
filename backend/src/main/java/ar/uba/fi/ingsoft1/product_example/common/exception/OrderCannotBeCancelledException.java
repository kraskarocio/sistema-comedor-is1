package ar.uba.fi.ingsoft1.product_example.common.exception;

public class OrderCannotBeCancelledException extends RuntimeException {
    public OrderCannotBeCancelledException(Long orderId, String currentState) {
        super(String.format("Order with id '%d' cannot be cancelled in current state '%s'", orderId, currentState));
    }
}
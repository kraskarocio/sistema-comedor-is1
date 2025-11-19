package ar.uba.fi.ingsoft1.product_example.common.exception;

public class OrderNotFoundException extends RuntimeException {
    public OrderNotFoundException(Long orderId) {
        super(String.format("Order with id '%d' not found", orderId));
    }
}
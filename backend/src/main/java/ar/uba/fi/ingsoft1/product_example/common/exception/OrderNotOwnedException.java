package ar.uba.fi.ingsoft1.product_example.common.exception;

public class OrderNotOwnedException extends RuntimeException {
    public OrderNotOwnedException(Long orderId, Long userId) {
        super(String.format("Order with id '%d' is not owned by user with id '%d'", orderId, userId));
    }
}
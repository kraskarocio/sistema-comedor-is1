package ar.uba.fi.ingsoft1.product_example.common.exception;

public class DuplicatedProductException extends RuntimeException {
    public DuplicatedProductException(Long productId) {
        super(String.format("Cannot add duplicated product with ID '%d'", productId));
    }
}

package ar.uba.fi.ingsoft1.product_example.common.exception;

public class CannotDeleteUsedItemException extends RuntimeException {
    public CannotDeleteUsedItemException(Long itemId) {
        super("Cannot delete item with ID " + itemId + " because it is in use.");
    }
}

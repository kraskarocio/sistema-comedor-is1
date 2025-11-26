package ar.uba.fi.ingsoft1.product_example.common.exception;

public class CannotDeleteUsedItemException extends RuntimeException {
    public CannotDeleteUsedItemException(String name) {
        super("Cannot delete item with name " + name + " because it is in use.");
    }
}

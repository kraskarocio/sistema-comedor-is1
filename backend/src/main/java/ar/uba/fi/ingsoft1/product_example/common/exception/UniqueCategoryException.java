package ar.uba.fi.ingsoft1.product_example.common.exception;

public class UniqueCategoryException extends RuntimeException {
    public UniqueCategoryException(String categoryName) {
        super(String.format("Category with name '%s' already exists", categoryName));
    }
}

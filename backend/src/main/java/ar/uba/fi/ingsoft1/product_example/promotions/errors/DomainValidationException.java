package ar.uba.fi.ingsoft1.product_example.promotions.errors;

import java.util.List;
import java.util.Map;

public class DomainValidationException extends RuntimeException {
    private final List<Map<String, Object>> errors;

    public DomainValidationException(String message, List<Map<String, Object>> errors) {
        super(message);
        this.errors = errors;
    }

    public List<Map<String, Object>> errors() {
        return errors;
    }
}

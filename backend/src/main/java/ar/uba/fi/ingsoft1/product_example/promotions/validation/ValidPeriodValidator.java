package ar.uba.fi.ingsoft1.product_example.promotions.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.lang.reflect.Method;
import java.time.OffsetDateTime;

public class ValidPeriodValidator implements ConstraintValidator<ValidPeriod, Object> {

    private String startField;
    private String endField;
    private boolean allowEqual;

    @Override
    public void initialize(ValidPeriod ann) {
        this.startField = ann.start();
        this.endField = ann.end();
        this.allowEqual = ann.allowEqual();
    }

    @Override
    public boolean isValid(Object bean, ConstraintValidatorContext ctx) {
        if (bean == null)
            return true;

        OffsetDateTime start = read(bean, startField);
        OffsetDateTime end = read(bean, endField);

        // @NotNull handles presence for POST/PUT
        if (start == null || end == null)
            return true;

        boolean ok = allowEqual ? !end.isBefore(start) : end.isAfter(start);
        if (ok)
            return true;

        // Point the violation at the "end" property with a clear message
        ctx.disableDefaultConstraintViolation();
        ctx.buildConstraintViolationWithTemplate("{Promotion.period.order}")
                .addPropertyNode(endField)
                .addConstraintViolation();
        return false;
    }

    private static OffsetDateTime read(Object bean, String prop) {
        String getter = "get" + Character.toUpperCase(prop.charAt(0)) + prop.substring(1);
        try {
            Method m = bean.getClass().getMethod(getter);
            Object v = m.invoke(bean);
            return (OffsetDateTime) v;
        } catch (ReflectiveOperationException e) {
            return null; // if no getter; validator becomes a no-op
        }
    }
}

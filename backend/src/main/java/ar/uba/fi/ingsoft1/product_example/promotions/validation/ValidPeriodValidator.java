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

        OffsetDateTime start = readDate(bean, startField);
        OffsetDateTime end = readDate(bean, endField);

        // @NotNull handles presence for POST/PUT
        if (start == null || end == null)
            return true;

        boolean ok = allowEqual ? !end.isBefore(start) : end.isAfter(start);
        if (ok)
            return true;

        // Point the violation at thesee both as nul "end" property with a clear message
        ctx.disableDefaultConstraintViolation();
        ctx.buildConstraintViolationWithTemplate("{Promotion.period.order}")
                .addPropertyNode(endField)
                .addConstraintViolation();
        return false;
    }

    private static OffsetDateTime readDate(Object bean, String prop) {
        Class<?> c = bean.getClass();
        try {
            // record accessor: startAt()
            var m = c.getMethod(prop);
            return (OffsetDateTime) m.invoke(bean);
        } catch (NoSuchMethodException e) {
            try {
                // JavaBean getter: getStartAt()
                var m = c.getMethod("get" + Character.toUpperCase(prop.charAt(0)) + prop.substring(1));
                return (OffsetDateTime) m.invoke(bean);
            } catch (ReflectiveOperationException ignore) {
                return null;
            }
        } catch (ReflectiveOperationException e) {
            return null;
        }
    }
}

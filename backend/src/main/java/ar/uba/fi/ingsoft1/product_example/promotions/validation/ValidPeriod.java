package ar.uba.fi.ingsoft1.product_example.promotions.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

import static java.lang.annotation.ElementType.TYPE;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

@Target(TYPE)
@Retention(RUNTIME)
@Constraint(validatedBy = ValidPeriodValidator.class)
@Documented
public @interface ValidPeriod {
    String message() default "{Promotion.period.order}"; // i18n key

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};

    // Property names on the target bean/record
    String start();

    String end();

    /** If true, end >= start. If false, end > start. */
    boolean allowEqual() default true;
}

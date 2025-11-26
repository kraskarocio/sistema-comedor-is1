package ar.uba.fi.ingsoft1.product_example.config;

import ar.uba.fi.ingsoft1.product_example.common.exception.*;
import ar.uba.fi.ingsoft1.product_example.user.exception.DuplicateEmailException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;

import org.springframework.core.annotation.Order;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.http.ProblemDetail;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.BindException;

import ar.uba.fi.ingsoft1.product_example.promotions.errors.DomainValidationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.core.Ordered;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.net.URI;
import java.util.*;

@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice
public class GlobalControllerExceptionHandler {
    private static final URI VALIDATION_TYPE = URI.create("https://api.example.com/problems/validation-error");
    private static final URI PARSE_TYPE = URI.create("https://api.example.com/problems/json-parse-error");
    private static final URI CONFLICT_TYPE = URI.create("https://api.example.com/problems/conflict");
    private static final URI DOMAIN_TYPE = URI.create("https://api.example.com/problems/domain-rule");
    private static final URI NOT_FOUND_TYPE = URI.create("https://api.example.com/problems/not-found");
    private static final URI FORBIDDEN_TYPE = URI.create("https://api.example.com/problems/forbidden");
    // --- Bean validation on @RequestBody DTOs (POST/PUT) ---
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.UNPROCESSABLE_ENTITY)    
    public ProblemDetail onMethodArgumentNotValid(MethodArgumentNotValidException ex, HttpServletRequest req) {
        var pd = ProblemDetail.forStatus(HttpStatus.UNPROCESSABLE_ENTITY);
        pd.setTitle("Validation failed");
        pd.setType(VALIDATION_TYPE);
        pd.setInstance(URI.create(req.getRequestURI()));
        pd.setProperty("code", "VALIDATION_ERROR");

        // Field errors (name, startAt, etc.)
        var fieldErrors = ex.getBindingResult().getFieldErrors().stream().map(fe -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("field", fe.getField());
            m.put("message", fe.getDefaultMessage());
            m.put("code", fe.getCode());
            m.put("rejectedValue", fe.getRejectedValue());
            return m;
        }).toList();

        // Global (object) errors — e.g., @ValidPeriod on the DTO
        var globalErrors = ex.getBindingResult().getGlobalErrors().stream().map(ge -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("object", ge.getObjectName());
            m.put("message", ge.getDefaultMessage());
            m.put("code", ge.getCode());
            return m;
        }).toList();

        var all = new ArrayList<Map<String, Object>>(fieldErrors.size() + globalErrors.size());
        all.addAll(fieldErrors);
        all.addAll(globalErrors);

        pd.setDetail(all.size() + " validation error(s)");
        pd.setProperty("errors", all);
        return pd;
    }

    @ExceptionHandler(BindException.class)
    @ResponseStatus(HttpStatus.UNPROCESSABLE_ENTITY)
    public ProblemDetail onBindException(BindException ex, HttpServletRequest req) {
        var pd = ProblemDetail.forStatus(HttpStatus.UNPROCESSABLE_ENTITY);
        pd.setTitle("Validation failed");
        pd.setType(VALIDATION_TYPE);
        pd.setInstance(URI.create(req.getRequestURI()));
        pd.setProperty("code", "VALIDATION_ERROR");

        // Field errors (name, startAt, etc.)
        var fieldErrors = ex.getBindingResult().getFieldErrors().stream().map(fe -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("field", fe.getField());
            m.put("message", fe.getDefaultMessage());
            m.put("code", fe.getCode());
            m.put("rejectedValue", fe.getRejectedValue());
            return m;
        }).toList();

        // Global (object) errors — e.g., @ValidPeriod on the DTO
        var globalErrors = ex.getBindingResult().getGlobalErrors().stream().map(ge -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("object", ge.getObjectName());
            m.put("message", ge.getDefaultMessage());
            m.put("code", ge.getCode());
            return m;
        }).toList();

        var all = new ArrayList<Map<String, Object>>(fieldErrors.size() + globalErrors.size());
        all.addAll(fieldErrors);
        all.addAll(globalErrors);

        pd.setDetail(all.size() + " validation error(s)");
        pd.setProperty("errors", all);
        return pd;
    }

    // --- Bean validation on @Validated params/services (e.g. path/query) ---
    @ExceptionHandler(ConstraintViolationException.class)
    @ResponseStatus(HttpStatus.UNPROCESSABLE_ENTITY)
    public ProblemDetail onConstraintViolation(ConstraintViolationException ex, HttpServletRequest req) {
        ProblemDetail pd = ProblemDetail.forStatus(HttpStatus.UNPROCESSABLE_ENTITY);
        pd.setTitle("Validation failed");
        pd.setType(VALIDATION_TYPE);
        pd.setInstance(URI.create(req.getRequestURI()));
        pd.setProperty("code", "VALIDATION_ERROR");

        var errors = ex.getConstraintViolations().stream().map(v -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("field", v.getPropertyPath().toString());
            m.put("message", v.getMessage());
            m.put("code", v.getConstraintDescriptor().getAnnotation().annotationType().getSimpleName());
            m.put("rejectedValue", v.getInvalidValue());
            return m;
        }).toList();

        pd.setDetail(errors.size() + " validation errors");
        pd.setProperty("errors", errors);
        return pd;
    }

    // --- Malformed JSON / wrong types in body ---
    @ExceptionHandler(HttpMessageNotReadableException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ProblemDetail onNotReadable(HttpMessageNotReadableException ex, HttpServletRequest req) {
        ProblemDetail pd = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        pd.setTitle("Malformed request body");
        pd.setType(PARSE_TYPE);
        pd.setInstance(URI.create(req.getRequestURI()));
        pd.setProperty("code", "JSON_PARSE_ERROR");

        String msg = Optional.ofNullable(ex.getMostSpecificCause()).map(Throwable::getMessage).orElse(ex.getMessage());
        pd.setDetail("The request could not be processed. Please check the format of your input.");
        pd.setProperty("errors", List.of(Map.of("message", msg)));
        return pd;
    }

    // --- Path/query type mismatch ---
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ProblemDetail onTypeMismatch(MethodArgumentTypeMismatchException ex, HttpServletRequest req) {
        ProblemDetail pd = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        pd.setTitle("Invalid parameter");
        pd.setType(PARSE_TYPE);
        pd.setInstance(URI.create(req.getRequestURI()));
        pd.setProperty("code", "TYPE_MISMATCH");
        pd.setDetail("Parameter '%s' value '%s' is not a valid %s"
                .formatted(ex.getName(), ex.getValue(),
                        Optional.ofNullable(ex.getRequiredType()).map(Class::getSimpleName).orElse("value")));
        return pd;
    }

    // --- Data conflicts (unique/FK) ---
    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ProblemDetail onDataIntegrity(DataIntegrityViolationException ex, HttpServletRequest req) {
        ProblemDetail pd = ProblemDetail.forStatus(HttpStatus.CONFLICT);
        pd.setTitle("Conflict");
        pd.setType(CONFLICT_TYPE);
        pd.setInstance(URI.create(req.getRequestURI()));
        pd.setProperty("code", "DATA_CONFLICT");
        pd.setDetail(Optional.ofNullable(ex.getMostSpecificCause()).map(Throwable::getMessage).orElse(ex.getMessage()));
        return pd;
    }

    // --- Domain business rules (thrown from from PromotionService) ---
    @ExceptionHandler(DomainValidationException.class)
    @ResponseStatus(HttpStatus.UNPROCESSABLE_ENTITY)
    public ProblemDetail onDomain(DomainValidationException ex, HttpServletRequest req) {
        ProblemDetail pd = ProblemDetail.forStatus(HttpStatus.UNPROCESSABLE_ENTITY);
        pd.setTitle("Business rule violation");
        pd.setType(DOMAIN_TYPE);
        pd.setInstance(URI.create(req.getRequestURI()));
        pd.setProperty("code", "DOMAIN_RULE_VIOLATION");
        pd.setDetail(ex.getMessage());
        pd.setProperty("errors", ex.errors());
        return pd;
    }

    private ProblemDetail buildResponseEntity(String message, URI type, String status, HttpStatus httpStatus, HttpServletRequest req) {
        ProblemDetail pd = ProblemDetail.forStatus(httpStatus);
        pd.setTitle(httpStatus.getReasonPhrase());
        pd.setType(type);
        pd.setInstance(URI.create(req.getRequestURI()));
        pd.setProperty("code", status);
        pd.setDetail(message);
        return pd;
    }

    @ExceptionHandler(ItemNotFoundException.class)
    public ProblemDetail handleItemNotFound(ItemNotFoundException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), NOT_FOUND_TYPE , "404", HttpStatus.NOT_FOUND, req);
    }


    @ExceptionHandler(AccessDeniedException.class)
    public ProblemDetail handleAccessDenied(AccessDeniedException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), FORBIDDEN_TYPE, "403", HttpStatus.FORBIDDEN, req);
    }

    @ExceptionHandler(DuplicatedIngredientException.class)
    public ProblemDetail handleDuplicatedIngredient(DuplicatedIngredientException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), CONFLICT_TYPE, "409", HttpStatus.CONFLICT, req);
    }

    @ExceptionHandler(DuplicatedProductException.class)
    public ProblemDetail handleDuplicatedProduct(DuplicatedProductException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), CONFLICT_TYPE, "409", HttpStatus.CONFLICT, req);
    }

    @ExceptionHandler(DuplicateEmailException.class)
    public ProblemDetail handleDuplicateEmail(DuplicateEmailException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), CONFLICT_TYPE, "409", HttpStatus.CONFLICT, req);
    }

    @ExceptionHandler(OrderNotFoundException.class)
    public ProblemDetail handleOrderNotFound(OrderNotFoundException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), NOT_FOUND_TYPE, "404", HttpStatus.NOT_FOUND, req);
    }

    @ExceptionHandler(OrderCannotBeCancelledException.class)
    public ProblemDetail handleOrderCannotBeCancelled(OrderCannotBeCancelledException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), CONFLICT_TYPE, "409", HttpStatus.CONFLICT, req);
    }

    @ExceptionHandler(OrderNotOwnedException.class)
    public ProblemDetail handleOrderNotOwned(OrderNotOwnedException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), FORBIDDEN_TYPE, "403", HttpStatus.FORBIDDEN, req);
    }

    @ExceptionHandler(InvalidNextStateException.class)
    public ProblemDetail handleInvalidNextState(InvalidNextStateException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), CONFLICT_TYPE, "409", HttpStatus.CONFLICT, req);
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ProblemDetail handleUserNotFound(UserNotFoundException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), NOT_FOUND_TYPE, "404", HttpStatus.NOT_FOUND, req);
    }

    @ExceptionHandler(CannotDeleteUsedItemException.class)
    public ProblemDetail handleCannotDeleteUsedItem(CannotDeleteUsedItemException ex, HttpServletRequest req){
        return buildResponseEntity(ex.getMessage(), CONFLICT_TYPE, "409", HttpStatus.CONFLICT, req);
    }

    @ExceptionHandler(InsufficientIngredientsException.class)
    public ProblemDetail handleInsufficientIngredients(InsufficientIngredientsException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), CONFLICT_TYPE, "409", HttpStatus.CONFLICT, req);
    }
    @ExceptionHandler(UniqueCategoryException.class)
    public ProblemDetail handleUniqueCategory(UniqueCategoryException ex, HttpServletRequest req) {
        return buildResponseEntity(ex.getMessage(), CONFLICT_TYPE, "409", HttpStatus.CONFLICT, req);
    }
}

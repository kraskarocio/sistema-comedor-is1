package ar.uba.fi.ingsoft1.product_example.config;

import ar.uba.fi.ingsoft1.product_example.common.exception.*;
import ar.uba.fi.ingsoft1.product_example.user.exception.DuplicateEmailException;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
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
import ar.uba.fi.ingsoft1.product_example.common.exception.DuplicatedProductException;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderNotFoundException;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderCannotBeCancelledException;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderNotOwnedException;
import ar.uba.fi.ingsoft1.product_example.common.exception.InvalidNextStateException;
import ar.uba.fi.ingsoft1.product_example.common.exception.UserNotFoundException;
import ar.uba.fi.ingsoft1.product_example.common.exception.InsufficientIngredientsException;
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
        pd.setDetail("Cannot parse JSON body");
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

    @ExceptionHandler(value = ItemNotFoundException.class, produces = "text/plain")
    @ApiResponse(responseCode = "404", description = "Referenced entity not found", content = @Content(mediaType = "text/plain", schema = @Schema(implementation = String.class, example = "Failed to find foo with id 42")))
    public ResponseEntity<String> handleItemNotFound(ItemNotFoundException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(AccessDeniedException.class)
    @ApiResponse(responseCode = "403", description = "Invalid jwt access token supplied", content = @Content(mediaType = "text/plain", schema = @Schema(implementation = String.class, example = "Access denied for user with id 42")))
    public ResponseEntity<String> handleAccessDenied(AccessDeniedException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(DuplicatedIngredientException.class)
    @ApiResponse(responseCode = "409", description = "Ingredient duplication error", content = @Content(mediaType = "text/plain", schema = @Schema(implementation = String.class, example = "Ingredient with id '5' is duplicated in product '10'")))
    public ResponseEntity<String> handleDuplicatedIngredient(DuplicatedIngredientException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
    }

    @ExceptionHandler(DuplicatedProductException.class)
    @ApiResponse(responseCode = "409", description = "Product duplication error", content = @Content(mediaType = "text/plain", schema = @Schema(implementation = String.class, example = "Product with id '10' is duplicated")))
    public ResponseEntity<String> handleDuplicatedProduct(DuplicatedProductException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
    }

    @ExceptionHandler(DuplicateEmailException.class)
    @ApiResponse(responseCode = "409", description = "Email duplication error", content = @Content)
    public ResponseEntity<String> handleDuplicateEmail(DuplicateEmailException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
    }

    @ExceptionHandler(OrderNotFoundException.class)
    @ApiResponse(responseCode = "404", description = "Order not found error", content = @Content(mediaType = "text/plain", schema = @Schema(implementation = String.class, example = "Order with id '15' not found")))
    public ResponseEntity<String> handleOrderNotFound(OrderNotFoundException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(OrderCannotBeCancelledException.class)
    @ApiResponse(responseCode = "409", description = "Order cannot be cancelled", content = @Content(mediaType = "text/plain", schema = @Schema(implementation = String.class, example = "Order with id '20' cannot be cancelled in current state 'SHIPPED'")))
    public ResponseEntity<String> handleOrderCannotBeCancelled(OrderCannotBeCancelledException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
    }

    @ExceptionHandler(OrderNotOwnedException.class)
    @ApiResponse(responseCode = "403", description = "Order not owned error", content = @Content(mediaType = "text/plain", schema = @Schema(implementation = String.class, example = "Order with id '25' is not owned by user with id '42'")))
    public ResponseEntity<String> handleOrderNotOwned(OrderNotOwnedException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(InvalidNextStateException.class)
    @ApiResponse(responseCode = "409", description = "Invalid state transition", content = @Content(mediaType = "text/plain", schema = @Schema(implementation = String.class, example = "Order with id '30' cannot advance from current state 'DELIVERED'")))
    public ResponseEntity<String> handleInvalidNextState(InvalidNextStateException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
    }

    @ExceptionHandler(UserNotFoundException.class)
    @ApiResponse(responseCode = "404", description = "User not found error", content = @Content(mediaType = "text/plain", schema = @Schema(implementation = String.class, example = "User with id '50' not found")))
    public ResponseEntity<String> handleUserNotFound(UserNotFoundException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(CannotDeleteUsedItemException.class)
    @ApiResponse(
        responseCode = "409", 
        description = "Cannot delete used item error", 
        content = @Content( 
            mediaType = "text/plain",
            schema = @Schema(implementation = String.class, 
            example = "Cannot delete item with id '60' because it is in use")
        )
    )
    public ProblemDetail handleCannotDeleteUsedItem(CannotDeleteUsedItemException ex, HttpServletRequest req){
        ProblemDetail pd = ProblemDetail.forStatus(HttpStatus.CONFLICT);
        pd.setTitle("Cannot delete item");
        pd.setType(CONFLICT_TYPE);
        pd.setInstance(URI.create(req.getRequestURI()));
        pd.setProperty("code", "ITEM_IN_USE");
        pd.setDetail(ex.getMessage());
        return pd;
    }

    @ExceptionHandler(InsufficientIngredientsException.class)
    @ApiResponse(
        responseCode = "409", 
        description = "Insufficient ingredients error", 
        content = @Content( 
            mediaType = "text/plain",
            schema = @Schema(implementation = String.class, 
            example = "Insufficient ingredients available to fulfill the order.")
        )
    )
    public ResponseEntity<String> handleInsufficientIngredients(InsufficientIngredientsException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
    }
}

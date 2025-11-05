package ar.uba.fi.ingsoft1.product_example.config;

import ar.uba.fi.ingsoft1.product_example.common.exception.ItemNotFoundException;
import ar.uba.fi.ingsoft1.product_example.common.exception.DuplicatedIngredientException;
import ar.uba.fi.ingsoft1.product_example.common.exception.DuplicatedProductException;
import ar.uba.fi.ingsoft1.product_example.common.exception.CannotDeleteUsedItemException;
import ar.uba.fi.ingsoft1.product_example.user.exception.DuplicateEmailException;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderNotFoundException;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderCannotBeCancelledException;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderNotOwnedException;
import ar.uba.fi.ingsoft1.product_example.common.exception.InvalidNextStateException;
import ar.uba.fi.ingsoft1.product_example.common.exception.UserNotFoundException;
import ar.uba.fi.ingsoft1.product_example.common.exception.InsufficientIngredientsException;
@RestControllerAdvice
public class GlobalControllerExceptionHandler {

    @ExceptionHandler(value = MethodArgumentNotValidException.class, produces = "text/plain")
    @ApiResponse(
            responseCode = "400",
            description = "Invalid arguments supplied",
            content = @Content(
                    mediaType = "text/plain",
                    schema = @Schema(implementation = String.class, example = "Validation failed because x, y, z")
            )
    )
    public ResponseEntity<String> handleMethodArgumentInvalid(MethodArgumentNotValidException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(value = ItemNotFoundException.class, produces = "text/plain")
    @ApiResponse(
            responseCode = "404",
            description = "Referenced entity not found",
            content = @Content(
                    mediaType = "text/plain",
                    schema = @Schema(implementation = String.class, 
                    example = "Failed to find foo with id 42")
            )
    )
    public ResponseEntity<String> handleItemNotFound(ItemNotFoundException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(AccessDeniedException.class)
    @ApiResponse(
        responseCode = "403", 
        description = "Invalid jwt access token supplied",
        content = @Content(
            mediaType = "text/plain",
            schema = @Schema(implementation = String.class, 
            example = "Access denied for user with id 42")
        )
    )
    public ResponseEntity<String> handleAccessDenied(AccessDeniedException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(DuplicatedIngredientException.class)
    @ApiResponse(
        responseCode = "409", 
        description = "Ingredient duplication error", 
        content = @Content(
            mediaType = "text/plain",
            schema = @Schema(implementation = String.class, 
            example = "Ingredient with id '5' is duplicated in product '10'")
        )
    )
    public ResponseEntity<String> handleDuplicatedIngredient(DuplicatedIngredientException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
    }

    @ExceptionHandler(DuplicatedProductException.class)
    @ApiResponse(
        responseCode = "409", 
        description = "Product duplication error", 
        content = @Content(
            mediaType = "text/plain",
            schema = @Schema(implementation = String.class, 
            example = "Product with id '10' is duplicated")
        )
    )
    public ResponseEntity<String> handleDuplicatedProduct(DuplicatedProductException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
    }

    @ExceptionHandler(DuplicateEmailException.class)
    @ApiResponse(responseCode = "409", description = "Email duplication error", content = @Content)
    public ResponseEntity<String> handleDuplicateEmail(DuplicateEmailException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
    }

    @ExceptionHandler(OrderNotFoundException.class)
    @ApiResponse(
        responseCode = "404", 
        description = "Order not found error", 
        content = @Content(
            mediaType = "text/plain",
            schema = @Schema(implementation = String.class, 
            example = "Order with id '15' not found")
        ))
    public ResponseEntity<String> handleOrderNotFound(OrderNotFoundException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(OrderCannotBeCancelledException.class)
    @ApiResponse(
        responseCode = "409", 
        description = "Order cannot be cancelled", 
        content = @Content(
            mediaType = "text/plain",
            schema = @Schema(implementation = String.class, 
            example = "Order with id '20' cannot be cancelled in current state 'SHIPPED'")
        )
    )
    public ResponseEntity<String> handleOrderCannotBeCancelled(OrderCannotBeCancelledException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
    }

    @ExceptionHandler(OrderNotOwnedException.class)
    @ApiResponse(
        responseCode = "403", 
        description = "Order not owned error", 
        content = @Content(
            mediaType = "text/plain",
            schema = @Schema(implementation = String.class, 
            example = "Order with id '25' is not owned by user with id '42'")
        )
    )
    public ResponseEntity<String> handleOrderNotOwned(OrderNotOwnedException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.FORBIDDEN);
    }
    
    @ExceptionHandler(InvalidNextStateException.class)
    @ApiResponse(
        responseCode = "409", 
        description = "Invalid state transition", 
        content = @Content(
            mediaType = "text/plain",
            schema = @Schema(implementation = String.class, 
            example = "Order with id '30' cannot advance from current state 'DELIVERED'")
        )
    )
    public ResponseEntity<String> handleInvalidNextState(InvalidNextStateException ex) {
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
    }
    @ExceptionHandler(UserNotFoundException.class)
    @ApiResponse(
        responseCode = "404", 
        description = "User not found error", 
        content = @Content( 
            mediaType = "text/plain",
            schema = @Schema(implementation = String.class, 
            example = "User with id '50' not found")
        )
    )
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
    public ResponseEntity<String> handleCannotDeleteUsedItem(CannotDeleteUsedItemException ex){
        return new ResponseEntity<>(ex.getMessage(), HttpStatus.CONFLICT);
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
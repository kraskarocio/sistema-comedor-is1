package ar.uba.fi.ingsoft1.product_example.products.DTO;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;

public record ProductIngredientCreateRequestDTO(
        @NotNull(message = "Ingredient ID cannot be null")
        Long ingredientId,
        
        @NotNull(message = "Quantity cannot be null")
        @DecimalMin(value = "0.01", message = "Quantity must be greater than 0")
        Double quantity
) {}

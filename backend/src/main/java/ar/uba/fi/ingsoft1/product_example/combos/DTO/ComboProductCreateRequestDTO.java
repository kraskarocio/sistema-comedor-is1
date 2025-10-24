package ar.uba.fi.ingsoft1.product_example.combos.DTO;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;

public record ComboProductCreateRequestDTO (
        @NotNull(message = "Ingredient ID cannot be null")
        Long productId,
        
        @NotNull(message = "Quantity cannot be null")
        @DecimalMin(value = "0.01", message = "Quantity must be greater than 0")
        Double quantity
) {}
package ar.uba.fi.ingsoft1.product_example.combos.DTO;

import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.DecimalMin;
import java.util.List;

public record ComboCreateDTO(
        @NotBlank(message = "Name cannot be empty") 
        String name,
        
        @NotBlank(message = "Description cannot be empty")
        String description,
        
        @NotBlank(message = "URL image cannot be empty")
        String urlImage,
        
        @NotNull(message = "Price cannot be null")
        @DecimalMin(value = "0.01", message = "Price must be greater than 0")
        Double price,
        
        @Valid
        List<ComboProductCreateRequest> products
) {
    public static record ComboProductCreateRequest (
            @NotNull(message = "Ingredient ID cannot be null")
            Long productId,
            
            @NotNull(message = "Quantity cannot be null")
            @DecimalMin(value = "0.01", message = "Quantity must be greater than 0")
            Double quantity
    ) {}
    
    public Combo asCombo() {
        return new Combo(name, description, urlImage, price);
    }
}

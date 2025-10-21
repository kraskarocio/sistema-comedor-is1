package ar.uba.fi.ingsoft1.product_example.products;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.DecimalMin;
import java.util.List;

public record ProductCreateDTO(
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
        List<ProductIngredientCreateRequest> ingredients
) {
    public static record ProductIngredientCreateRequest(
            @NotNull(message = "Ingredient ID cannot be null")
            Long ingredientId,
            
            @NotNull(message = "Quantity cannot be null")
            @DecimalMin(value = "0.01", message = "Quantity must be greater than 0")
            Double quantity
    ) {}
    
    public Product asProduct() {
        return new Product(name, description, urlImage, price);
    }
}

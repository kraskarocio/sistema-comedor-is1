package ar.uba.fi.ingsoft1.product_example.products.DTO;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.DecimalMin;
import java.util.List;

import ar.uba.fi.ingsoft1.product_example.products.domain.Product;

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
        List<ProductIngredientCreateRequestDTO> ingredients,
        
        List<Long> categoryIds
) {
    public Product asProduct() {
        return new Product(name, description, urlImage, price);
    }
}

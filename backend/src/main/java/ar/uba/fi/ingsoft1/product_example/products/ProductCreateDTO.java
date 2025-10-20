package ar.uba.fi.ingsoft1.product_example.products;

import lombok.NonNull;
import org.springframework.validation.annotation.Validated;

import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;

import java.util.Set;

record ProductCreateDTO(
        @Validated @NonNull String name,
        @Validated @NonNull String description,
        @Validated @NonNull String urlImage,
        @Validated @NonNull Double price,
        @Validated @NonNull Integer stock,
        @Validated Set<Long> ingredients
) {
    public Product asProduct(Set<Ingredient> ingredientsObj) {
        return new Product(name, description, urlImage, price, stock, ingredientsObj);
    }
}

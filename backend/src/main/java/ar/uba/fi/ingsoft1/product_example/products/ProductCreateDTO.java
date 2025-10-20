package ar.uba.fi.ingsoft1.product_example.products;

import lombok.NonNull;
import org.springframework.validation.annotation.Validated;

record ProductCreateDTO(
        @Validated @NonNull String name,
        @Validated @NonNull String description,
        @Validated @NonNull String urlImage,
        @Validated @NonNull Double price,
        @Validated @NonNull Integer stock
) {
    public Product asProduct() {
        return new Product(name, description, urlImage, price, stock);
    }
}

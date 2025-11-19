package ar.uba.fi.ingsoft1.product_example.products.DTO;

import java.util.List;
import java.util.Optional;

import ar.uba.fi.ingsoft1.product_example.products.domain.Product;

public record ProductUpdateDTO(
        Optional<String> name,
        Optional<String> description,
        Optional<String> urlImage,
        Optional<Double> price,
        Optional<List<ProductIngredientCreateRequestDTO>> ingredients,
        Optional<List<Long>> categoryIds
) {
    public Product applyTo(Product product) {
        name.ifPresent(product::setName);
        description.ifPresent(product::setDescription);
        urlImage.ifPresent(product::setUrlImage);
        price.ifPresent(product::setPrice);
        return product;
    }
}

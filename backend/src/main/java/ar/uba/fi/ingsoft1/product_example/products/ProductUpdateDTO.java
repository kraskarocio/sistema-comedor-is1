package ar.uba.fi.ingsoft1.product_example.products;

import java.util.List;
import java.util.Optional;

record ProductUpdateDTO(
        Optional<String> name,
        Optional<String> description,
        Optional<String> urlImage,
        Optional<Double> price,
        Optional<List<ProductCreateDTO.ProductIngredientCreateRequest>> ingredients
) {
    public Product applyTo(Product product) {
        name.ifPresent(product::setName);
        description.ifPresent(product::setDescription);
        urlImage.ifPresent(product::setUrlImage);
        price.ifPresent(product::setPrice);
        return product;
    }
}

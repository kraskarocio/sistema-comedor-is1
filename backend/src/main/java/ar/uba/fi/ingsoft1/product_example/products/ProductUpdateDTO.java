package ar.uba.fi.ingsoft1.product_example.products;

import java.util.Optional;
import java.util.Set;

record ProductUpdateDTO(
        Optional<String> name,
        Optional<String> description,
        Optional<String> urlImage,
        Optional<Double> price,
        Optional<Integer> stock,
        Optional<Set<Long>> ingredients
) {
    public Product applyTo(Product product) {
        name.ifPresent(product::setName);
        description.ifPresent(product::setDescription);
        urlImage.ifPresent(product::setUrlImage);
        price.ifPresent(product::setPrice);
        stock.ifPresent(product::setStock);
        ingredients.ifPresent(s -> product.setIngredients((Set) s));
        return product;
    }
}

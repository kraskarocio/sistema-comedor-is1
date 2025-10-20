package ar.uba.fi.ingsoft1.product_example.products;

import java.util.Set;
import java.util.stream.Collectors;

import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import jakarta.persistence.criteria.CriteriaBuilder.In;

import java.util.Collections;

record ProductDTO(
        long id,
        String name,
        String description,
        String urlImage,
        Double price,
        Integer stock,
        Set<Long> ingredients_id
) {
    public ProductDTO(Product product) {
        this(product.getId(),
             product.getName(),
             product.getDescription(),
             product.getUrlImage(),
             product.getPrice(),
             product.getStock(),
             product.getIngredients().stream()
                .map(Ingredient::getId)
                .collect(Collectors.toSet())
        );
    }
}

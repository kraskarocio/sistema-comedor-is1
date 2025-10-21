package ar.uba.fi.ingsoft1.product_example.products;

import ar.uba.fi.ingsoft1.product_example.productingredient.dto.ProductIngredientDTOForProduct;
import java.util.List;

record ProductDTO(
        long id,
        String name,
        String description,
        String urlImage,
        Double price,
        List<ProductIngredientDTOForProduct> ingredients,
        Integer maxStockPossible
) {
    public ProductDTO(Product product) {
        this(
            product.getId(),
            product.getName(),
            product.getDescription(),
            product.getUrlImage(),
            product.getPrice(),
            product.getProductIngredients().stream()
                .map(ProductIngredientDTOForProduct::new)
                .toList(),
            calculateMaxStockPossible(product)
        );
    }

    private static Integer calculateMaxStockPossible(Product product) {
        if (product.getProductIngredients().isEmpty()) {
            return null; 
        }

        return product.getProductIngredients().stream()
            .mapToInt(ingredient -> {
                var ingredientStock = ingredient.getIngredient().getStock();
                var needed = ingredient.getQuantity();
                if (needed == 0) return Integer.MAX_VALUE; 
                return (int) Math.floor(ingredientStock / needed);
            })
            .min()
            .orElse(0);
    }
}

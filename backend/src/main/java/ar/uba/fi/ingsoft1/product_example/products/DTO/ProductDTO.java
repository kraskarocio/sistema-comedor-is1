package ar.uba.fi.ingsoft1.product_example.products.DTO;

import ar.uba.fi.ingsoft1.product_example.common.StockCalculator;
import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientDTOForProduct;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryDTO;

import java.util.List;

public record ProductDTO(
        long id,
        String name,
        String description,
        String urlImage,
        Double price,
        List<ProductIngredientDTOForProduct> ingredients,
        Integer maxStockPossible,
        List<CategoryDTO> categories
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
            StockCalculator.calculateProductStock(product),
            product.getCategories().stream()
                .map(CategoryDTO::new)
                .toList()
        );
    }
}

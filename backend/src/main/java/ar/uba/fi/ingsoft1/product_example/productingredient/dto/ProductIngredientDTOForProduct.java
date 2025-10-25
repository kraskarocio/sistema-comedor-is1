package ar.uba.fi.ingsoft1.product_example.productingredient.dto;
import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;
public record ProductIngredientDTOForProduct(
        Long ingredientId,
        String ingredientName,
        Double quantity
) {
    public ProductIngredientDTOForProduct(ProductIngredient pi) {
        this(
            pi.getIngredient().getId(),
            pi.getIngredient().getName(),
            pi.getQuantity()
        );
    }
}


package ar.uba.fi.ingsoft1.product_example.productingredient.DTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;
public record ProductIngredientDTOForProduct(
        Long ingredientId,
        Double quantity
) {
    public ProductIngredientDTOForProduct(ProductIngredient pi) {
        this(
            pi.getIngredient().getId(),
            pi.getQuantity()
        );
    }
}


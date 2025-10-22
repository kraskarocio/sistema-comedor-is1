package ar.uba.fi.ingsoft1.product_example.comboproduct.DTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;

public record ComboProductDTOForCombo(
        Long productId,
        Double quantity
) {
    public ComboProductDTOForCombo (ComboProduct cp) {
        this(
            cp.getProduct().getId(),
           	cp.getQuantity()
        );
    }
}


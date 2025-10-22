package ar.uba.fi.ingsoft1.product_example.comboproduct.DTO;

import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;

public record ComboProductDTO(
        Long comboId,
        Long productId,
        Double quantity
) {

    public ComboProductDTO(ComboProduct comboProduct) {
        this(
            comboProduct.getCombo().getId(),
            comboProduct.getProduct().getId(),
            comboProduct.getQuantity()
        );
    }
}

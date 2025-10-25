package ar.uba.fi.ingsoft1.product_example.comboproduct.DTO;

import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;
import java.util.Optional;

public record ComboProductUpdateDTO(
        Optional<Double> quantity
) {
    public ComboProduct applyTo(ComboProduct comboProduct) {
        quantity.ifPresent(comboProduct::setQuantity);
        return comboProduct;
    }
}

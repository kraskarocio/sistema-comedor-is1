package ar.uba.fi.ingsoft1.product_example.combos.DTO;

import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductDTOForCombo;
import ar.uba.fi.ingsoft1.product_example.common.StockCalculator;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.DecimalMin;
import java.util.List;

public record ComboDTO(
        long id,
        String name,
        String description,
        String urlImage,
        Double price,
        List<ComboProductDTOForCombo> products,
        Integer maxStockPossible
) {
    public ComboDTO(Combo combo) {
        this(
            combo.getId(),
            combo.getName(),
            combo.getDescription(),
            combo.getUrlImage(),
            combo.getPrice(),
            combo.getComboProducts().stream()
                .map(ComboProductDTOForCombo::new)
                .toList(),
						StockCalculator.calculateComboStock(combo)
        );
    }
}

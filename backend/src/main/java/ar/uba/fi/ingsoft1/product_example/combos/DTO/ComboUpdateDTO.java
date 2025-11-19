package ar.uba.fi.ingsoft1.product_example.combos.DTO;

import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import java.util.Optional;
import java.util.List;

public record ComboUpdateDTO(
        Optional<String> name,
        Optional<String> description,
        Optional<String> urlImage,
        Optional<Double> price,
        Optional<List<ComboProductCreateRequestDTO>> products,
        Optional<List<Long>> categoryIds
) {
    public Combo applyTo(Combo combo) {
        name.ifPresent(combo::setName);
        description.ifPresent(combo::setDescription);
        urlImage.ifPresent(combo::setUrlImage);
        price.ifPresent(combo::setPrice);
        return combo;
    }
}

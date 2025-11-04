package ar.uba.fi.ingsoft1.product_example.category.DTO;

import java.util.Optional;

public record CategorySearchDTO(
        Optional<String> name
) {
}

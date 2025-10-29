package ar.uba.fi.ingsoft1.product_example.products.DTO;

import java.util.Optional;

public record ProductSearchDTO(
        Optional<String> name
) {
}

package ar.uba.fi.ingsoft1.product_example.comboproduct.DTO;

import lombok.NonNull;
import org.springframework.validation.annotation.Validated;

public record ComboProductCreateDTO(
        @Validated @NonNull Long comboId,
        @Validated @NonNull Long productId,
        @Validated @NonNull Double quantity
) {
}

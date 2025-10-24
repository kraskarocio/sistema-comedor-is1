package ar.uba.fi.ingsoft1.product_example.promotions;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.*;
import java.time.OffsetDateTime;

public record PromotionUpsertDTO(
        @NotBlank String name,
        @NotNull @Min(0) Integer priority,
        @NotNull Boolean active,
        @NotNull CombiningMode combiningMode,
        OffsetDateTime startAt,
        OffsetDateTime endAt,
        @NotNull JsonNode when,
        @NotNull JsonNode action) {
}

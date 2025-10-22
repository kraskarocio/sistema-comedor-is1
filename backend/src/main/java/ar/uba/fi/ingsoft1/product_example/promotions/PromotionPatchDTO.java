package ar.uba.fi.ingsoft1.product_example.promotions;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.OffsetDateTime;

public record PromotionPatchDTO(
        String name,
        Integer priority,
        Boolean active,
        CombiningMode combiningMode,
        OffsetDateTime startAt,
        OffsetDateTime endAt,
        JsonNode when,
        JsonNode action) {
}

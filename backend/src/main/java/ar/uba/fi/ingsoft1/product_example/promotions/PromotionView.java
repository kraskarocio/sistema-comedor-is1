package ar.uba.fi.ingsoft1.product_example.promotions;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.OffsetDateTime;

public record PromotionView(
        Long id,
        String name,
        int priority,
        boolean active,
        CombiningMode combiningMode,
        OffsetDateTime startAt,
        OffsetDateTime endAt,
        JsonNode when, // the DSL as JSON
        JsonNode action // the DSL as JSON
) {
}

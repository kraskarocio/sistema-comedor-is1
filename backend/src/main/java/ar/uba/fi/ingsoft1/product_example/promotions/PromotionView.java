package ar.uba.fi.ingsoft1.product_example.promotions;

import java.time.OffsetDateTime;

public record PromotionView(
        Long id,
        String name,
        int priority,
        boolean active,
        CombiningMode combiningMode,
        OffsetDateTime startAt,
        OffsetDateTime endAt,
        String urlImage,
        Expr when,
        Action action) {
}

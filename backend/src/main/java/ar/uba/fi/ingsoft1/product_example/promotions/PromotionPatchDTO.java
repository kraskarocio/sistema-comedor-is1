package ar.uba.fi.ingsoft1.product_example.promotions;

import jakarta.validation.Valid;
import java.time.OffsetDateTime;
import java.util.Optional;

public record PromotionPatchDTO(
        Optional<String> name,
        Optional<Integer> priority,
        Optional<Boolean> active,
        Optional<CombiningMode> combiningMode,
        Optional<OffsetDateTime> startAt,
        Optional<OffsetDateTime> endAt,
        Optional<String> urlImage,
        Optional<@Valid Expr> when, // typed optional
        Optional<@Valid Action> action // typed optional
) {
}

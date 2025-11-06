package ar.uba.fi.ingsoft1.product_example.promotions;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.OffsetDateTime;

import org.hibernate.validator.constraints.URL;

public record PromotionUpsertDTO(
        @NotBlank String name,
        @NotNull @PositiveOrZero Integer priority,
        @NotNull Boolean active,
        @NotNull CombiningMode combiningMode,
        @NotNull OffsetDateTime startAt,
        @NotNull OffsetDateTime endAt,
        @Size(max = 4000) @URL(regexp = "https?://.+") String urlImage,
        @NotNull @Valid Expr when, // TYPED (polymorphic) + cascaded validation
        @NotNull @Valid Action action // TYPED (polymorphic) + cascaded validation
) {
    @AssertTrue(message = "startAt must be <= endAt")
    public boolean isValidWindow() {
        return startAt == null || endAt == null || !startAt.isAfter(endAt);
    }
}

package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnPatch;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.hibernate.validator.constraints.URL;
import org.openapitools.jackson.nullable.JsonNullable;

import java.time.OffsetDateTime;

public record PromotionPatchDTO(
        JsonNullable<@NotNull(groups = OnPatch.class, message = "{PromotionPatch.name.NotNull}") @NotBlank(groups = OnPatch.class, message = "{PromotionPatch.name.NotBlank}") String> name,

        JsonNullable<Integer> priority,
        JsonNullable<Boolean> active,

        // Not clearable
        JsonNullable<@NotNull(groups = OnPatch.class, message = "{PromotionPatch.combiningMode.NotNull}") CombiningMode> combiningMode,

        // Not clearable (only replace with a valid date)
        JsonNullable<@NotNull(groups = OnPatch.class, message = "{PromotionPatch.startAt.NotNull}") OffsetDateTime> startAt,

        JsonNullable<@NotNull(groups = OnPatch.class, message = "{PromotionPatch.endAt.NotNull}") OffsetDateTime> endAt,

        // urlImage may be cleared (null) or omitted; keep URL check when non-null
        JsonNullable<@URL(regexp = "https?://.+", message = "{Promotion.urlImage.URL}") String> urlImage,

        // Not clearable: must be present (non-null) if provided
        JsonNullable<@Valid @NotNull(groups = OnPatch.class, message = "{PromotionPatch.when.NotNull}") Expr> when,
        JsonNullable<@Valid @NotNull(groups = OnPatch.class, message = "{PromotionPatch.action.NotNull}") Action> action) {
    public PromotionPatchDTO {
        if (name == null)
            name = JsonNullable.undefined();
        if (priority == null)
            priority = JsonNullable.undefined();
        if (active == null)
            active = JsonNullable.undefined();
        if (combiningMode == null)
            combiningMode = JsonNullable.undefined();
        if (startAt == null)
            startAt = JsonNullable.undefined();
        if (endAt == null)
            endAt = JsonNullable.undefined();
        if (urlImage == null)
            urlImage = JsonNullable.undefined();
        if (when == null)
            when = JsonNullable.undefined();
        if (action == null)
            action = JsonNullable.undefined();
    }
}

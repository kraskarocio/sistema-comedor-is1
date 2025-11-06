package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnPatch;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.hibernate.validator.constraints.URL;
import org.openapitools.jackson.nullable.JsonNullable;

import java.time.OffsetDateTime;

public record PromotionPatchDTO(
        JsonNullable<@NotBlank(groups = OnPatch.class) String> name,
        JsonNullable<Integer> priority,
        JsonNullable<Boolean> active,
        JsonNullable<@NotNull(groups = OnPatch.class) CombiningMode> combiningMode,
        JsonNullable<OffsetDateTime> startAt,
        JsonNullable<OffsetDateTime> endAt,
        JsonNullable<@URL(regexp = "https?://.+") String> urlImage,
        JsonNullable<@Valid @NotNull(groups = OnPatch.class) Expr> when,
        JsonNullable<@Valid @NotNull(groups = OnPatch.class) Action> action) {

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

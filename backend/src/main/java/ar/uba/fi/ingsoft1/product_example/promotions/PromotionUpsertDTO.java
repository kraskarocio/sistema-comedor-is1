package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnCreate;
import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnUpdate;
import ar.uba.fi.ingsoft1.product_example.promotions.validation.ValidPeriod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.hibernate.validator.constraints.URL;

import java.time.OffsetDateTime;

@ValidPeriod(start = "startAt", end = "endAt", allowEqual = true, groups = { OnCreate.class,
        OnUpdate.class }, message = "{Promotion.period.order}")
public record PromotionUpsertDTO(
        @NotBlank(message = "{Promotion.name.NotBlank}") String name,

        @NotNull(message = "{Promotion.priority.NotNull}") @PositiveOrZero(message = "{Promotion.priority.PositiveOrZero}") Integer priority,

        @NotNull(message = "{Promotion.active.NotNull}") Boolean active,

        @NotNull(message = "{Promotion.combiningMode.NotNull}") CombiningMode combiningMode,

        @NotNull(message = "{Promotion.startAt.NotNull}") OffsetDateTime startAt,

        @NotNull(message = "{Promotion.endAt.NotNull}") OffsetDateTime endAt,

        @Size(max = 4000) @URL(regexp = "https?://.+", message = "{Promotion.urlImage.URL}") String urlImage,

        @NotNull(message = "{Promotion.when.NotNull}") @Valid Expr when,

        @NotNull(message = "{Promotion.action.NotNull}") @Valid Action action) {
}

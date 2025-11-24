package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnPatch;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.hibernate.validator.constraints.URL;
import org.openapitools.jackson.nullable.JsonNullable;

import java.time.OffsetDateTime;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = """
        Partial update payload for a promotion.
        Only fields that are explicitly provided will be updated.
        In JSON:
        - Omitted field => leave current value unchanged.
        - Field present with null value => clear it (only allowed for some fields such as urlImage).
        """, example = """
        {
          "name": "3x2 on alfajores (updated)",
          "priority": 20,
          "urlImage": null,
          "when": {
            "op": "itemUnitsInCategoryAtLeast",
            "category": { "name": "Alfajores" },
            "minUnits": 4
          },
          "action": {
            "op": "nForMInSelector",
            "n": 4,
            "m": 3,
            "selector": {
              "op": "inCategory",
              "category": { "name": "Alfajores" }
            },
            "capTotalCents": 20000
          }
        }
        """)
public record PromotionPatchDTO(
        @Schema(description = """
                New name of the promotion.
                - Omitted: name is left unchanged.
                - Present with null: invalid (name cannot be cleared).
                """, example = "3x2 on alfajores", nullable = true) JsonNullable<@NotNull(groups = OnPatch.class, message = "{PromotionPatch.name.NotNull}") @NotBlank(groups = OnPatch.class, message = "{PromotionPatch.name.NotBlank}") String> name,

        @Schema(description = """
                New priority.
                - Omitted: priority is left unchanged.
                - Present with a number: replaces the existing priority.
                - Present with null: invalid (cannot be cleared).
                """, example = "10", nullable = true) JsonNullable<Integer> priority,

        @Schema(description = """
                New active flag.
                - Omitted: active flag is left unchanged.
                - Present with true/false: replaces existing value.
                - Present with null: invalid (cannot be cleared).
                """, example = "true", nullable = true) JsonNullable<Boolean> active,

        // Not clearable
        @Schema(description = """
                New combining mode for the promotion.
                - Omitted: combining mode is left unchanged.
                - Present with non-null value: replaces existing value.
                - Present with null: invalid (cannot be cleared).
                """, example = "EXCLUSIVE", nullable = true) JsonNullable<@NotNull(groups = OnPatch.class, message = "{PromotionPatch.combiningMode.NotNull}") CombiningMode> combiningMode,

        // Not clearable (only replace with a valid date)
        @Schema(description = """
                New start date of the promotion validity window.
                - Omitted: start date is left unchanged.
                - Present with non-null value: replaces existing start date.
                - Present with null: invalid (cannot be cleared).
                """, type = "string", format = "date-time", example = "2025-11-24T10:00:00Z", nullable = true) JsonNullable<@NotNull(groups = OnPatch.class, message = "{PromotionPatch.startAt.NotNull}") OffsetDateTime> startAt,

        @Schema(description = """
                New end date of the promotion validity window.
                - Omitted: end date is left unchanged.
                - Present with non-null value: replaces existing end date.
                - Present with null: invalid (cannot be cleared).
                """, type = "string", format = "date-time", example = "2025-12-31T23:59:59Z", nullable = true) JsonNullable<@NotNull(groups = OnPatch.class, message = "{PromotionPatch.endAt.NotNull}") OffsetDateTime> endAt,

        @Schema(description = """
                New image URL associated with the promotion.
                - Omitted: urlImage is left unchanged.
                - Present with a non-null URL: replaces the existing image URL.
                - Present with null: clears the image URL.
                """, example = "https://example.com/images/promotions/3x2-alfajores.png", nullable = true, maxLength = 4000) JsonNullable<@URL(regexp = "https?://.+", message = "{Promotion.urlImage.URL}") String> urlImage,

        @Schema(description = """
                New condition expression.
                - Omitted: condition is left unchanged.
                - Present with non-null value: replaces the existing condition.
                - Present with null: invalid (cannot be cleared).
                """, nullable = true, example = """
                {
                  "op": "itemUnitsInCategoryAtLeast",
                  "category": { "name": "Alfajores" },
                  "minUnits": 4
                }
                """) JsonNullable<@Valid @NotNull(groups = OnPatch.class, message = "{PromotionPatch.when.NotNull}") Expr> when,

        @Schema(description = """
                New action definition.
                - Omitted: action is left unchanged.
                - Present with non-null value: replaces the existing action.
                - Present with null: invalid (cannot be cleared).
                """, nullable = true, example = """
                {
                  "op": "nForMInSelector",
                  "n": 4,
                  "m": 3,
                  "selector": {
                    "op": "inCategory",
                    "category": { "name": "Alfajores" }
                  },
                  "capTotalCents": 20000
                }
                """) JsonNullable<@Valid @NotNull(groups = OnPatch.class, message = "{PromotionPatch.action.NotNull}") Action> action) {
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

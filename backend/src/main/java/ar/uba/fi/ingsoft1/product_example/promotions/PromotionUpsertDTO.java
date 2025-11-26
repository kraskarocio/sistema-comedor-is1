package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnCreate;
import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnUpdate;
import ar.uba.fi.ingsoft1.product_example.promotions.validation.ValidPeriod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.hibernate.validator.constraints.URL;

import java.time.OffsetDateTime;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Payload used to create or fully replace a promotion. All fields are required for creation and PUT operations.", example = """
        {
          "name": "3x2 on alfajores",
          "priority": 10,
          "active": true,
          "combiningMode": "NORMAL",
          "startAt": "2025-11-24T10:00:00Z",
          "endAt": "2025-12-31T23:59:59Z",
          "urlImage": "https://example.com/images/promotions/3x2-alfajores.png",
          "when": {
            "op": "itemUnitsInCategoryAtLeast",
            "category": { "name": "Alfajores" },
            "minUnits": 3
          },
          "action": {
            "op": "nForMInSelector",
            "n": 3,
            "m": 2,
            "selector": {
              "op": "inCategory",
              "category": { "name": "Alfajores" }
            },
            "capTotalCents": null
          }
        }
        """)
@ValidPeriod(start = "startAt", end = "endAt", allowEqual = true, groups = { OnCreate.class,
        OnUpdate.class }, message = "{Promotion.period.order}")
public record PromotionUpsertDTO(

        @Schema(description = "Human-readable name of the promotion.", example = "3x2 on alfajores") @NotBlank(message = "{Promotion.name.NotBlank}") 
        String name,

        @Schema(description = "Non-negative integer indicating the promotion priority. "
                + "Higher values mean higher priority when resolving overlaps.", example = "10") 
                @NotNull(message = "{Promotion.priority.NotNull}") @PositiveOrZero(message = "{Promotion.priority.PositiveOrZero}") 
                
        Integer priority,

        @Schema(description = "Whether the promotion is enabled. Disabled promotions are ignored when pricing carts.", example = "true") @NotNull(message = "{Promotion.active.NotNull}") 
        Boolean active,

        @Schema(description = "How this promotion combines with other promotions (e.g. EXCLUSIVE, NORMAL, STACKABLE).", example = "NORMAL") @NotNull(message = "{Promotion.combiningMode.NotNull}") 
        CombiningMode combiningMode,

        @Schema(description = "Start of the promotion validity period (inclusive) in ISO-8601 format.", type = "string", format = "date-time", example = "2025-11-24T10:00:00Z") @NotNull(message = "{Promotion.startAt.NotNull}") 
        OffsetDateTime startAt,

        @Schema(description = "End of the promotion validity period (inclusive) in ISO-8601 format.", type = "string", format = "date-time", example = "2025-12-31T23:59:59Z") @NotNull(message = "{Promotion.endAt.NotNull}") 
        OffsetDateTime endAt,

        @Schema(description = "Optional image URL associated with the promotion.", example = "https://example.com/images/promotions/3x2-alfajores.png", nullable = true, maxLength = 4000) @Size(max = 4000) @URL(regexp = "https?://.+", message = "{Promotion.urlImage.URL}") 
        String urlImage,

        @Schema(description = "Condition expression that determines when the promotion applies.", requiredMode = Schema.RequiredMode.REQUIRED, example = """
                {
                  "op": "itemUnitsInCategoryAtLeast",
                  "category": { "name": "Alfajores" },
                  "minUnits": 3
                }
                """) @NotNull(message = "{Promotion.when.NotNull}") 
        @Valid Expr when,
        @Schema(description = "Action to perform when the condition is satisfied (e.g. N-for-M in a selector).", requiredMode = Schema.RequiredMode.REQUIRED, example = """
                {
                  "op": "nForMInSelector",
                  "n": 3,
                  "m": 2,
                  "selector": {
                    "op": "inCategory",
                    "category": { "name": "Alfajores" }
                  },
                  "capTotalCents": null
                }
                """) @NotNull(message = "{Promotion.action.NotNull}") 
                @Valid Action action
  ) {
}

package ar.uba.fi.ingsoft1.product_example.promotions;

import java.time.OffsetDateTime;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Read-only view of a promotion as returned by the API.")
public record PromotionView(

        @Schema(description = "Promotion identifier.", example = "1") Long id,

        @Schema(description = "Human-readable name of the promotion.", example = "3x2 on alfajores") String name,

        @Schema(description = "Priority used to resolve conflicts between promotions. "
                + "Higher value means higher priority.", example = "10") int priority,

        @Schema(description = "Whether the promotion is currently active.", example = "true") boolean active,

        @Schema(description = "How this promotion combines with other promotions.") CombiningMode combiningMode,

        @Schema(description = "Start of the promotion validity period (inclusive) in ISO-8601 format.", type = "string", format = "date-time", example = "2025-11-24T10:00:00Z") OffsetDateTime startAt,

        @Schema(description = "End of the promotion validity period (inclusive) in ISO-8601 format.", type = "string", format = "date-time", example = "2025-12-31T23:59:59Z") OffsetDateTime endAt,

        @Schema(description = "Optional URL of an image/banner that represents the promotion.", example = "https://example.com/images/promotions/3x2-alfajores.png", nullable = true) String urlImage,

        @Schema(description = "Condition expression that must be satisfied for the promotion to apply.") Expr when,

        @Schema(description = "Action to perform when the condition is satisfied (discount, gift, etc.).") Action action) {
}

package ar.uba.fi.ingsoft1.product_example.promotions;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = """
        How a promotion combines with other promotions when pricing a cart.
        The exact behavior is defined by the pricing engine:
        - EXCLUSIVE: cannot be combined with other promotions in the same context.
        - NORMAL: default behavior, can be combined with a set of stackable promotions.
        - STACKABLE: explicitly allowed to stack with other promotions.
        """)
public enum CombiningMode {

    @Schema(description = "Promotion is mutually exclusive: if this promotion applies, competing promotions may not.")
    EXCLUSIVE,

    @Schema(description = "Default combining behavior, can be combined with a set of stackable promotions.")
    NORMAL,

    @Schema(description = "Promotion is explicitly stackable with other promotions where allowed.")
    STACKABLE
}

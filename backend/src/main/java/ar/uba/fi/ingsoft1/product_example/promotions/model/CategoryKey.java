package ar.uba.fi.ingsoft1.product_example.promotions.model;

import jakarta.validation.constraints.AssertTrue;

// Swagger / OpenAPI
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Accept {id} or {name} on the wire; normalize to id on save.
 */
@Schema(description = """
        Category selector used in expressions and selectors.
        Exactly one of `id` or `name` must be provided:
        - { "id": 1 }
        - { "name": "Alfajores" }
        """)
public record CategoryKey(

        @Schema(description = "Numeric category identifier. Must be present if name is null.", example = "1", nullable = true) Long id,

        @Schema(description = "Category name. Must be present if id is null.", example = "Alfajores", nullable = true) String name) {
    public static CategoryKey byId(long id) {
        return new CategoryKey(id, null);
    }

    public static CategoryKey byName(String name) {
        return new CategoryKey(null, name);
    }

    @AssertTrue(message = "CategoryKey must have either id or name")
    public boolean hasIdOrName() {
        return id != null || (name != null && !name.isBlank());
    }
}

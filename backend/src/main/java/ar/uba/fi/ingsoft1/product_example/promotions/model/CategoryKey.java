package ar.uba.fi.ingsoft1.product_example.promotions.model;

import jakarta.validation.constraints.AssertTrue;

/** Accept {id} or {name} on the wire; normalize to id on save. */
public record CategoryKey(Long id, String name) {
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

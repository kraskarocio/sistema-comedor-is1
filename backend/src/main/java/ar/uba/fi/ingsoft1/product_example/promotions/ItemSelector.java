package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

// Swagger / OpenAPI
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = """
        Selector used by actions to choose which cart items are affected.
        Serialized as a tagged union using the `op` field, examples:
        - { "op": "any" }
        - { "op": "inCategory", "category": { "id": 1 } }
        - { "op": "productId", "id": 42 }
        - { "op": "comboId", "id": 7 }
        """, oneOf = {
        ItemSelector.Any.class,
        ItemSelector.InCategory.class,
        ItemSelector.ProductId.class,
        ItemSelector.ComboId.class
})
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "op")
@JsonSubTypes({
        @JsonSubTypes.Type(value = ItemSelector.Any.class, name = "any"),
        @JsonSubTypes.Type(value = ItemSelector.InCategory.class, name = "inCategory"),
        @JsonSubTypes.Type(value = ItemSelector.ProductId.class, name = "productId"),
        @JsonSubTypes.Type(value = ItemSelector.ComboId.class, name = "comboId")
})
public sealed interface ItemSelector
        permits ItemSelector.Any, ItemSelector.InCategory, ItemSelector.ProductId, ItemSelector.ComboId {

    @Schema(name = "ItemSelectorAny", description = "Matches any cart item (no filtering). JSON: { \"op\": \"any\" }")
    record Any() implements ItemSelector {
    }

    @Schema(name = "ItemSelectorInCategory", description = """
            Matches items that belong to the given category (by id or name).
            JSON example:
            { "op": "inCategory", "category": { "id": 1 } }
            """)
    record InCategory(
            @Schema(description = "Category selector (by id or name) used to filter items.", implementation = CategoryKey.class) @NotNull @Valid CategoryKey category)
            implements ItemSelector {
    }

    @Schema(name = "ItemSelectorProductId", description = """
            Matches a specific product by id.
            JSON example:
            { "op": "productId", "id": 42 }
            """)
    record ProductId(
            @Schema(description = "Product identifier to match.", example = "42") @Positive long id)
            implements ItemSelector {
    }

    @Schema(name = "ItemSelectorComboId", description = """
            Matches a specific combo by id.
            JSON example:
            { "op": "comboId", "id": 7 }
            """)
    record ComboId(
            @Schema(description = "Combo identifier to match.", example = "7") @Positive long id)
            implements ItemSelector {
    }
}

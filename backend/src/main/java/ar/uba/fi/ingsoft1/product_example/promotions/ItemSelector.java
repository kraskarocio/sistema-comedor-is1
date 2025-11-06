package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "op")
@JsonSubTypes({
        @JsonSubTypes.Type(value = ItemSelector.Any.class, name = "any"),
        @JsonSubTypes.Type(value = ItemSelector.InCategory.class, name = "inCategory"),
        @JsonSubTypes.Type(value = ItemSelector.ProductId.class, name = "productId"),
        @JsonSubTypes.Type(value = ItemSelector.ComboId.class, name = "comboId")
})
public sealed interface ItemSelector
        permits ItemSelector.Any, ItemSelector.InCategory, ItemSelector.ProductId, ItemSelector.ComboId {

    record Any() implements ItemSelector {
    }

    record InCategory(@NotNull @Valid CategoryKey category) implements ItemSelector {
    }

    record ProductId(@Positive long id) implements ItemSelector {
    }

    record ComboId(@Positive long id) implements ItemSelector {
    }
}

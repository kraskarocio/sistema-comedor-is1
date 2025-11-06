package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Stream;

public final class PricingContext {

    private final List<CartItemView> items;
    private final Function<CategoryKey, Long> categoryIdResolver;

    public PricingContext(List<CartItemView> items,
            Function<CategoryKey, Long> categoryIdResolver) {
        this.items = List.copyOf(items);
        this.categoryIdResolver = Objects.requireNonNull(categoryIdResolver);
    }

    public List<CartItemView> items() {
        return items;
    }

    public Stream<CartItemView> match(ItemSelector selector) {
        return switch (selector) {
            case ItemSelector.Any __ -> items.stream();
            case ItemSelector.ProductId p ->
                items.stream().filter(it -> it.type() == CartItemView.ItemType.PRODUCT && it.referenceId() == p.id());
            case ItemSelector.ComboId c ->
                items.stream().filter(it -> it.type() == CartItemView.ItemType.COMBO && it.referenceId() == c.id());
            case ItemSelector.InCategory ic -> {
                Long cid = resolveCategoryId(ic.category());
                yield items.stream().filter(it -> it.categoryIds().contains(cid));
            }
        };
    }

    public Long resolveCategoryId(CategoryKey key) {
        Long id = key.id();
        if (id != null)
            return id;
        Long resolved = categoryIdResolver.apply(key);
        if (resolved == null)
            throw new IllegalArgumentException("Unknown category: " + key);
        return resolved;
    }

    // Convenience helpers (computed on the fly — no legacy state kept)
    public int cartSubtotalCents() {
        return items.stream().mapToInt(it -> it.unitPriceCents() * it.quantity()).sum();
    }

    public int subtotalForCategoryId(long categoryId) {
        return items.stream()
                .filter(it -> it.categoryIds().contains(categoryId))
                .mapToInt(it -> it.unitPriceCents() * it.quantity())
                .sum();
    }
}

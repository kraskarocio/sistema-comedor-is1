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
				return new ArrayList<>(items);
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

    public int wholeUnitsFor(ItemSelector selector) {
        return (int) Math.floor(
                match(selector).mapToDouble(CartItemView::quantity).sum());
    }

    public Map<Integer, Integer> unitPriceBucketsFor(ItemSelector selector) {
        var map = new HashMap<Integer, Integer>();
        match(selector).forEach(it -> {
            int unit = Math.max(0, it.unitPriceCents());
            int units = (int) Math.floor(Math.max(0.0, it.quantity()));
            if (unit > 0 && units > 0)
                map.merge(unit, units, Integer::sum);
        });
        return map; // unitPriceCents -> whole units
    }

    // Convenience helpers (computed on the fly)
    public int cartSubtotalCents() {
        long sum = items.stream()
                .mapToLong(it -> Math.round((double) it.unitPriceCents() * it.quantity()))
                .sum();
        return Action.clampNonNegativeInt(sum);
    }

    public int subtotalForCategoryId(long categoryId) {
        long sum = items.stream()
                .filter(it -> it.categoryIds().contains(categoryId))
                .mapToLong(it -> Math.round((double) it.unitPriceCents() * it.quantity()))
                .sum();
        return Action.clampNonNegativeInt(sum);
    }

}

package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;

import java.time.OffsetDateTime;
import java.util.*;
import java.util.function.Function;

public class PromoContext {
    private final OffsetDateTime now;
    private final Set<String> customerSegments;
    private final List<CartItemView> items;
    private final Function<CategoryKey, Long> categoryIdResolver;

    public PromoContext(OffsetDateTime now, Set<String> segments,
            List<CartItemView> items,
            Function<CategoryKey, Long> categoryIdResolver) {
        this.now = now;
        this.customerSegments = Set.copyOf(segments == null ? Set.of() : segments);
        this.items = List.copyOf(items);
        this.categoryIdResolver = Objects.requireNonNull(categoryIdResolver);
    }

    public OffsetDateTime getNow() {
        return now;
    }

    public Set<String> getCustomerSegments() {
        return customerSegments;
    }

    public List<CartItemView> items() {
        return items;
    }

    /**
     * Resolves the numeric category id for the given key.
     * Returns {@code null} if the category is unknown.
     */
    public Long resolveCategoryId(CategoryKey key) {
        Long id = key.id();
        if (id != null) {
            return id;
        }
        // May be null if the resolver does not know this key.
        return categoryIdResolver.apply(key);
    }
}

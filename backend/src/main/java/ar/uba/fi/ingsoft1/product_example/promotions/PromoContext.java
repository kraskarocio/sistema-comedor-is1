package ar.uba.fi.ingsoft1.product_example.promotions;

import java.time.OffsetDateTime;
import java.util.Map;
import java.util.Set;

public class PromoContext {
    private final OffsetDateTime now;
    private final Set<String> customerSegments;
    private final int cartSubtotalCents;
    private final Set<String> cartCategories;

    private final Map<String, Object> bag;

    public PromoContext(OffsetDateTime now, Set<String> segments, int subtotalCents, Set<String> categories) {
        this.now = now;
        this.customerSegments = segments;
        this.cartSubtotalCents = subtotalCents;
        this.cartCategories = categories;
        this.bag = Map.of(
                "cart.subtotal", cartSubtotalCents,
                "cart.categories", cartCategories);
    }

    public OffsetDateTime getNow() {
        return now;
    }

    public Set<String> getCustomerSegments() {
        return customerSegments;
    }

    public double num(String path) {
        return ((Number) bag.getOrDefault(path, 0)).doubleValue();
    }

    @SuppressWarnings("unchecked")
    public Set<String> strings(String path) {
        return (Set<String>) bag.getOrDefault(path, Set.of());
    }
}

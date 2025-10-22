package ar.uba.fi.ingsoft1.product_example.promotions;

import java.util.Map;

public record PricingContext(int cartSubtotalCents,
        Map<String, Integer> categorySubtotalsCents) {
    public int subtotalForCategory(String cat) {
        return categorySubtotalsCents.getOrDefault(cat, 0);
    }
}

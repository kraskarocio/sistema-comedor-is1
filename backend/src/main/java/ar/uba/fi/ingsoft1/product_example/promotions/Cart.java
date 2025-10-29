package ar.uba.fi.ingsoft1.product_example.promotions;

import java.util.Map;
import java.util.Set;

/** Minimal placeholder just so PromotionService can run. */
public record Cart(
        int subtotalCents,
        Set<String> categories,
        Set<String> customerSegments,
        Map<String, Integer> categorySubtotalsCents) {
}

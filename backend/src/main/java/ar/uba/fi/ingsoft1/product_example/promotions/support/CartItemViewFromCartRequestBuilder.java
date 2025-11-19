package ar.uba.fi.ingsoft1.product_example.promotions.support;

import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.promotions.CartPricingItemDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.CartPricingRequestDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView.ItemType;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import static java.util.Objects.requireNonNull;

/**
 * Builds CartItemView list from a CartPricingRequestDTO (cart snapshot from
 * frontend).
 *
 * It does NOT trust client-side prices: it resolves name, unitPriceCents and
 * categoryIds
 * from the Product/Combo repositories, using only id + type + quantity from the
 * request.
 */
@Component
@RequiredArgsConstructor
public class CartItemViewFromCartRequestBuilder {

    private final ProductRepository productRepository;
    private final ComboRepository comboRepository;

    @Transactional(readOnly = true)
    public List<CartItemView> fromRequest(CartPricingRequestDTO dto) {
        requireNonNull(dto, "cart pricing request dto is null");
        var items = dto.items();
        if (items == null || items.isEmpty()) {
            return List.of();
        }

        var out = new ArrayList<CartItemView>(items.size());
        for (CartPricingItemDTO line : items) {
            if (line == null) {
                continue;
            }

            double qty = line.quantity();
            if (qty <= 0d) {
                // ignore non-positive quantities
                continue;
            }

            Long refId = requireNonNull(line.referenceId(), "CartPricingItemDTO.referenceId is null");
            ItemType type = requireNonNull(line.type(), "CartPricingItemDTO.type is null");

            switch (type) {
                case PRODUCT -> {
                    var p = productRepository.findById(refId)
                            .orElseThrow(() -> new IllegalArgumentException("Missing product id=" + refId));
                    int unitPriceCents = cents(p.getPrice());
                    var catIds = p.getCategories().stream()
                            .map(Category::getId)
                            .collect(Collectors.toSet());
                    // For cart pricing, we always use DB name (no override in request)
                    out.add(new CartItemView(
                            p.getId(),
                            p.getName(),
                            ItemType.PRODUCT,
                            qty,
                            unitPriceCents,
                            catIds));
                }
                case COMBO -> {
                    var c = comboRepository.findById(refId)
                            .orElseThrow(() -> new IllegalArgumentException("Missing combo id=" + refId));
                    int unitPriceCents = cents(c.getPrice()); // already in cents, but we clamp
                    var catIds = c.getCategories().stream()
                            .map(Category::getId)
                            .collect(Collectors.toSet());
                    out.add(new CartItemView(
                            c.getId(),
                            c.getName(),
                            ItemType.COMBO,
                            qty,
                            unitPriceCents,
                            catIds));
                }
                default -> throw new IllegalArgumentException("Unknown CartPricingItemDTO.type: " + type);
            }
        }

        return out;
    }

    /**
     * Treat Number as “already in cents”; round + clamp, same as
     * CartItemViewFromDtoBuilder.
     */
    private static int cents(Number value) {
        if (value == null) {
            return 0;
        }
        long v = Math.round(value.doubleValue());
        if (v < 0) {
            return 0;
        }
        if (v > Integer.MAX_VALUE) {
            return Integer.MAX_VALUE;
        }
        return (int) v;
    }
}

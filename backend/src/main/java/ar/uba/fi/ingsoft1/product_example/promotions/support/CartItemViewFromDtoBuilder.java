package ar.uba.fi.ingsoft1.product_example.promotions.support;

import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderItemResponseDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView.ItemType;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.category.domain.Category;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

import static java.util.Objects.requireNonNull;

/** Builds CartItemView list from an OrderResponseDTO. */
@Component
@RequiredArgsConstructor
public class CartItemViewFromDtoBuilder {

    private final ProductRepository productRepository;
    private final ComboRepository comboRepository;

    @Transactional(readOnly = true)
    public List<CartItemView> fromDto(OrderResponseDTO dto) {
        requireNonNull(dto, "order dto is null");
        var items = dto.items();
        if (items == null || items.isEmpty())
            return List.of();

        var out = new ArrayList<CartItemView>(items.size());
        for (OrderItemResponseDTO line : items) {
            if (line == null)
                continue;
            int qty = line.quantity() == null ? 0 : line.quantity();
            if (qty <= 0)
                continue;

            Long refId = requireNonNull(line.referenceId(), "OrderItem.referenceId is null");
            String type = safeUpper(line.type());

            switch (type) {
                case "PRODUCT" -> {
                    var p = productRepository.findById(refId)
                            .orElseThrow(() -> new IllegalArgumentException("Missing product id=" + refId));
                    int unitPriceCents = cents(p.getPrice()); // already in cents in your model
                    var catIds = p.getCategories().stream()
                            .map(Category::getId).collect(Collectors.toSet());
                    out.add(new CartItemView(p.getId(), ItemType.PRODUCT, qty, unitPriceCents, catIds));
                }
                case "COMBO" -> {
                    var c = comboRepository.findById(refId)
                            .orElseThrow(() -> new IllegalArgumentException("Missing combo id=" + refId));
                    int unitPriceCents = cents(c.getPrice()); // already in cents
                    var catIds = c.getCategories().stream()
                            .map(Category::getId).collect(Collectors.toSet());
                    out.add(new CartItemView(c.getId(), ItemType.COMBO, qty, unitPriceCents, catIds));
                }
                default -> throw new IllegalArgumentException("Unknown OrderItem.type: " + line.type());
            }
        }
        return out;
    }

    private static String safeUpper(String s) {
        return s == null ? "" : s.toUpperCase();
    }

    /** Treat your Double as “already in cents”; round + clamp. */
    private static int cents(Double value) {
        if (value == null)
            return 0;
        long v = Math.round(value);
        if (v < 0)
            return 0;
        if (v > Integer.MAX_VALUE)
            return Integer.MAX_VALUE;
        return (int) v;
    }
}

package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryDTO;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategorySearchDTO;
import ar.uba.fi.ingsoft1.product_example.category.service.CategoryService;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;
import ar.uba.fi.ingsoft1.product_example.promotions.support.CartItemViewFromDtoBuilder;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.function.Function;

/**
 * Promotions pricing entrypoint.
 *
 * Core API works on List<CartItemView>, with an adapter that accepts
 * OrderResponseDTO.
 */
@Service
@RequiredArgsConstructor
public class PromotionPricingService {

    private final PromotionRepository promoRepo;
    private final ObjectMapper om;
    private final CartItemViewFromDtoBuilder viewBuilder;
    private final CategoryService categoryService;
    private final Clock clock; // inject for testability

    /**
     * Core pricing method that works on a list of CartItemView.
     * This is the method to use for cart pricing, order pricing, etc.
     */
    @Transactional(readOnly = true)
    public PricingResult applyPromotionsToItems(List<CartItemView> items, Set<String> customerSegments) {
        // Defensive null handling
        List<CartItemView> safeItems = (items == null) ? List.of() : items;
        Set<String> safeSegments = (customerSegments == null) ? Set.of() : Set.copyOf(customerSegments);

        // Category resolver: by id if present, otherwise by name via CategoryService
        var resolver = (Function<CategoryKey, Long>) ck -> {
            if (ck.id() != null) {
                return ck.id();
            }
            if (ck.name() != null) {
                var list = categoryService.getCategories(new CategorySearchDTO(java.util.Optional.of(ck.name())));
                return list.stream()
                        .filter(dto -> dto.name().equalsIgnoreCase(ck.name()))
                        .map(CategoryDTO::id)
                        .findFirst()
                        .orElse(null);
            }
            return null;
        };

        var now = OffsetDateTime.now(clock);
        var promoCtx = new PromoContext(now, safeSegments, safeItems, resolver);
        var pricingCtx = new PricingContext(safeItems, resolver);

        final int subtotal = pricingCtx.cartSubtotalCents();

        // Three-bin combiner (EXCLUSIVE vs NORMAL + STACKABLE)
        int stackableTotal = 0;
        List<AppliedDetail> stackableApplied = new ArrayList<>();

        int bestNormal = 0;
        AppliedDetail bestNormalApplied = null;

        int bestExclusive = 0;
        AppliedDetail bestExApplied = null;

        // Evaluate active promotions
        for (Promotion p : promoRepo.findActiveAt(now)) {
            try {
                final Expr when = om.treeToValue(p.getWhenJson(), Expr.class);
                if (!when.eval(promoCtx)) {
                    continue;
                }

                final Action action = om.treeToValue(p.getActionJson(), Action.class);
                final int d = Math.max(0, action.apply(pricingCtx));
                if (d <= 0) {
                    continue;
                }

                switch (p.getCombiningMode()) {
                    case EXCLUSIVE -> {
                        if (d > bestExclusive) {
                            bestExclusive = d;
                            bestExApplied = new AppliedDetail(p.getId(), p.getName(), d);
                        }
                    }
                    case NORMAL -> {
                        if (d > bestNormal) {
                            bestNormal = d;
                            bestNormalApplied = new AppliedDetail(p.getId(), p.getName(), d);
                        }
                    }
                    case STACKABLE -> {
                        stackableTotal = safeMin(subtotal, safeAdd(stackableTotal, d));
                        stackableApplied.add(new AppliedDetail(p.getId(), p.getName(), d));
                    }
                }
            } catch (JsonProcessingException e) {
                // TODO: log & skip this promotion
                // For now, we just skip this promo if JSON is invalid
            }
        }

        // Decide: best EXCLUSIVE vs (best NORMAL + all STACKABLE)
        int comboDiscount = safeMin(subtotal, safeAdd(bestNormal, stackableTotal));

        if (bestExclusive >= comboDiscount) {
            int discount = safeMin(subtotal, bestExclusive);
            List<AppliedDetail> applied = (bestExApplied == null) ? List.of() : List.of(bestExApplied);
            return new PricingResult(subtotal, discount, subtotal - discount, applied);
        } else {
            int discount = comboDiscount;
            List<AppliedDetail> applied = new ArrayList<>();
            if (bestNormalApplied != null) {
                applied.add(bestNormalApplied);
            }
            applied.addAll(stackableApplied);
            return new PricingResult(subtotal, discount, subtotal - discount, applied);
        }
    }

    @Transactional(readOnly = true)
    public PricingResult applyPromotionsToItems(List<CartItemView> items) {
        // No customer segments (anonymous).
        return applyPromotionsToItems(items, Set.of());
    }

    /**
     * Legacy/adapter entrypoint that takes an OrderResponseDTO.
     * Keeps compatibility with existing callers by delegating to
     * applyPromotionsToItems.
     */
    @Transactional(readOnly = true)
    public PricingResult applyPromotions(OrderResponseDTO order) {
        var items = viewBuilder.fromDto(order);
        return applyPromotionsToItems(items);
    }

    private static int safeAdd(int a, int b) {
        long s = (long) a + (long) b;
        if (s > Integer.MAX_VALUE) {
            return Integer.MAX_VALUE;
        }
        if (s < 0) {
            return 0;
        }
        return (int) s;
    }

    private static int safeMin(int a, int b) {
        return Math.min(a, b);
    }

    public record AppliedDetail(
            Long promotionId,
            String name,
            int discountCents) {
    }

    public record PricingResult(
            int subtotalCents,
            int discountCents,
            int totalCents,
            List<AppliedDetail> applied) {
    }
}

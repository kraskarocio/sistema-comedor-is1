package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;
import ar.uba.fi.ingsoft1.product_example.promotions.support.CartItemViewFromDtoBuilder;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryDTO;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategorySearchDTO;
import ar.uba.fi.ingsoft1.product_example.category.service.CategoryService;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.*;
import java.util.function.Function;

/**
 * New promotions pricing entrypoint using:
 * - DTO -> CartItemView builder
 * - new PromoContext / PricingContext (items + selector)
 * - legacy combiner logic (best EXCLUSIVE vs best NORMAL + STACKABLE)
 */
@Service
@RequiredArgsConstructor
public class PromotionPricingService {

    private final PromotionRepository promoRepo;
    private final ObjectMapper om;
    private final CartItemViewFromDtoBuilder viewBuilder;
    private final CategoryService categoryService;
    private final Clock clock; // inject for testability

    @Transactional(readOnly = true)
    public PricingResult applyPromotions(OrderResponseDTO order) {
        // 1) Build evaluation/pricing contexts
        var items = viewBuilder.fromDto(order);

        var resolver = (Function<CategoryKey, Long>) ck -> {
            if (ck.id() != null)
                return ck.id();
            if (ck.name() != null) {
                var list = categoryService.getCategories(new CategorySearchDTO(Optional.of(ck.name())));
                return list.stream()
                        .filter(dto -> dto.name().equalsIgnoreCase(ck.name()))
                        .map(CategoryDTO::id)
                        .findFirst()
                        .orElse(null);
            }
            return null;
        };

        var now = OffsetDateTime.now(clock);
        var promoCtx = new PromoContext(now, Set.of(), items, resolver);
        var pricingCtx = new PricingContext(items, resolver);

        final int subtotal = pricingCtx.cartSubtotalCents();

        // 2) Three-bin combiner (borrowed from legacy service)
        int stackableTotal = 0;
        List<AppliedDetail> stackableApplied = new ArrayList<>();

        int bestNormal = 0;
        AppliedDetail bestNormalApplied = null;

        int bestExclusive = 0;
        AppliedDetail bestExApplied = null;

        // 3) Evaluate active promos
        for (Promotion p : promoRepo.findActiveAt(now)) {
            try {
                final Expr when = om.treeToValue(p.getWhenJson(), Expr.class);
                if (!when.eval(promoCtx))
                    continue;

                final Action action = om.treeToValue(p.getActionJson(), Action.class);
                final int d = Math.max(0, action.apply(pricingCtx));
                if (d <= 0)
                    continue;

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
            }
        }

        // 4) Decide: best EXCLUSIVE vs (best NORMAL + all STACKABLE)
        int comboDiscount = safeMin(subtotal, safeAdd(bestNormal, stackableTotal));

        if (bestExclusive >= comboDiscount) {
            int discount = safeMin(subtotal, bestExclusive);
            List<AppliedDetail> applied = (bestExApplied == null) ? List.of() : List.of(bestExApplied);
            return new PricingResult(subtotal, discount, subtotal - discount, applied);
        } else {
            int discount = comboDiscount;
            List<AppliedDetail> applied = new ArrayList<>();
            if (bestNormalApplied != null)
                applied.add(bestNormalApplied);
            applied.addAll(stackableApplied);
            return new PricingResult(subtotal, discount, subtotal - discount, applied);
        }
    }

    private static int safeAdd(int a, int b) {
        long s = (long) a + (long) b;
        if (s > Integer.MAX_VALUE)
            return Integer.MAX_VALUE;
        if (s < 0)
            return 0;
        return (int) s;
    }

    private static int safeMin(int a, int b) {
        return Math.min(a, b);
    }

    // Same result shape you already return from legacy PromotionService
    public record AppliedDetail(
            Long promotionId, String name, int discountCents) {
    }

    public record PricingResult(
            int subtotalCents, int discountCents, int totalCents,
            List<AppliedDetail> applied) {
    }
}

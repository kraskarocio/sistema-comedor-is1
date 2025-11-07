package ar.uba.fi.ingsoft1.product_example.promotions;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PromotionService {

    private final PromotionRepository promoRepo;
    private final ObjectMapper om;

    @Transactional(readOnly = true)
    public PricingResult priceCart(Cart cart) {
        final OffsetDateTime now = OffsetDateTime.now();
        final int subtotal = cart.subtotalCents();
        final PromoContext ctx = new PromoContext(now, cart.customerSegments(), subtotal, cart.categories());
        final PricingContext pctx = new PricingContext(subtotal, cart.categorySubtotalsCents());

        int stackableTotal = 0;
        List<Applied> stackableApplied = new ArrayList<>();

        int bestNormal = 0;
        Applied bestNormalApplied = null;

        int bestExclusive = 0;
        Applied bestExApplied = null;

        List<Promotion> promotions = promoRepo.findActiveAt(now);
        if (promotions == null) promotions = Collections.emptyList();

        for (Promotion p : promotions) {
            if (p == null) continue;

            try {
                final Expr when = (p.getWhenJson() != null) ? om.treeToValue(p.getWhenJson(), Expr.class) : null;
                if (when == null || !when.eval(ctx)) continue;

                final Action action = (p.getActionJson() != null) ? om.treeToValue(p.getActionJson(), Action.class) : null;
                if (action == null) continue;

                int d = Math.max(0, action.apply(pctx));
                if (d <= 0) continue;

                switch (p.getCombiningMode()) {
                    case EXCLUSIVE -> {
                        if (d > bestExclusive) {
                            bestExclusive = d;
                            bestExApplied = new Applied(safeName(p), d);
                        }
                    }
                    case NORMAL -> {
                        if (d > bestNormal) {
                            bestNormal = d;
                            bestNormalApplied = new Applied(safeName(p), d);
                        }
                    }
                    case STACKABLE -> {
                        stackableTotal = Math.min(subtotal, stackableTotal + d);
                        stackableApplied.add(new Applied(safeName(p), d));
                    }
                }

            } catch (JsonProcessingException e) {
                continue;
            } catch (Exception e) {
                continue;
            }
        }

        int comboDiscount = Math.min(subtotal, bestNormal + stackableTotal);

        if (bestExclusive >= comboDiscount) {
            int discount = Math.min(bestExclusive, subtotal);
            List<Applied> applied = (bestExApplied != null) ? List.of(bestExApplied) : List.of();
            return new PricingResult(subtotal, discount, subtotal - discount, applied);
        } else {
            int discount = comboDiscount;
            List<Applied> applied = new ArrayList<>();
            if (bestNormalApplied != null) applied.add(bestNormalApplied);
            applied.addAll(stackableApplied);
            return new PricingResult(subtotal, discount, subtotal - discount, applied);
        }
    }

    private String safeName(Promotion p) {
        return (p != null && p.getName() != null) ? p.getName() : "Unknown Promotion";
    }

    public record Applied(String name, int discountCents) { }

    public record PricingResult(int subtotalCents, int discountCents, int totalCents, List<Applied> applied) { }
}

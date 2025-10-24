package ar.uba.fi.ingsoft1.product_example.promotions;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.JsonProcessingException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PromotionService {

    private final PromotionRepository promoRepo;
    private final com.fasterxml.jackson.databind.ObjectMapper om;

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

        for (Promotion p : promoRepo.findActiveAt(now)) {
            try {
                final Expr when = om.treeToValue(p.getWhenJson(), Expr.class);
                if (!when.eval(ctx))
                    continue;

                final Action action = om.treeToValue(p.getActionJson(), Action.class);
                final int d = Math.max(0, action.apply(pctx));
                if (d <= 0)
                    continue;

                switch (p.getCombiningMode()) {
                    case EXCLUSIVE -> {
                        if (d > bestExclusive) {
                            bestExclusive = d;
                            bestExApplied = new Applied(p.getName(), d);
                        }
                    }
                    case NORMAL -> {
                        if (d > bestNormal) {
                            bestNormal = d;
                            bestNormalApplied = new Applied(p.getName(), d);
                        }
                    }
                    case STACKABLE -> {
                        stackableTotal = Math.min(subtotal, stackableTotal + d);
                        stackableApplied.add(new Applied(p.getName(), d));
                    }
                }
            } catch (JsonProcessingException ignore) {
                /* log & skip */ }
        }

        // Compare: best EXCLUSIVE vs (best NORMAL + all STACKABLES)
        int comboDiscount = Math.min(subtotal, bestNormal + stackableTotal);
        if (bestExclusive >= comboDiscount) {
            int discount = Math.min(bestExclusive, subtotal);
            List<Applied> applied = (bestExApplied == null) ? List.of() : List.of(bestExApplied);
            return new PricingResult(subtotal, discount, subtotal - discount, applied);
        } else {
            int discount = comboDiscount;
            List<Applied> applied = new ArrayList<>();
            if (bestNormalApplied != null)
                applied.add(bestNormalApplied);
            applied.addAll(stackableApplied);
            return new PricingResult(subtotal, discount, subtotal - discount, applied);
        }
    }

    public record Applied(String name, int discountCents) {
    }

    public record PricingResult(int subtotalCents, int discountCents, int totalCents, List<Applied> applied) {
    }
}

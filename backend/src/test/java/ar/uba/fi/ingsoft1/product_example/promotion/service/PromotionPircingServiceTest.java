package ar.uba.fi.ingsoft1.product_example.promotion.service;

import ar.uba.fi.ingsoft1.product_example.category.service.CategoryService;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.promotions.Action;
import ar.uba.fi.ingsoft1.product_example.promotions.CombiningMode;
import ar.uba.fi.ingsoft1.product_example.promotions.Expr;
import ar.uba.fi.ingsoft1.product_example.promotions.Promotion;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionPricingService;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionRepository;
import ar.uba.fi.ingsoft1.product_example.promotions.support.CartItemViewFromDtoBuilder;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PromotionPircingServiceTest {

    @Mock
    private PromotionRepository promotionRepository;

    @Mock
    private CategoryService categoryService;

    @Mock
    private CartItemViewFromDtoBuilder viewBuilder;

    @Mock
    private com.fasterxml.jackson.databind.ObjectMapper objectMapper;

    @InjectMocks
    private PromotionPricingService promotionPricingService;

    private Clock fixedClock;

    @BeforeEach
    void setup() {
        fixedClock = Clock.fixed(Instant.parse("2025-11-07T12:00:00Z"), ZoneOffset.UTC);
        promotionPricingService = new PromotionPricingService(
                promotionRepository,
                objectMapper,
                viewBuilder,
                categoryService,
                fixedClock
        );
    }

    @Test
    void applyPromotions_EmptyPromotions() throws Exception {
        OrderResponseDTO order = new OrderResponseDTO(
                1L,
                1L,
                OrderStatus.PENDING,
                Timestamp.from(fixedClock.instant()),
                Collections.emptyList()
        );

        when(viewBuilder.fromDto(order)).thenReturn(List.of());
        when(promotionRepository.findActiveAt(any())).thenReturn(List.of());

        PromotionPricingService.PricingResult result = promotionPricingService.applyPromotions(order);

        assertEquals(0, result.subtotalCents());
        assertEquals(0, result.discountCents());
        assertEquals(0, result.totalCents());
        assertTrue(result.applied().isEmpty());
    }

    @Test
    void applyPromotions_WithDiscount() throws Exception {
        OrderResponseDTO order = new OrderResponseDTO(
                1L,
                1L,
                OrderStatus.PENDING,
                Timestamp.from(fixedClock.instant()),
                Collections.emptyList()
        );

        when(viewBuilder.fromDto(order)).thenReturn(List.of());

        Promotion promo = mock(Promotion.class);
        when(promo.getId()).thenReturn(10L);
        when(promo.getName()).thenReturn("PromoTest");
        when(promo.getCombiningMode()).thenReturn(CombiningMode.NORMAL);
        when(promo.getWhenJson()).thenReturn(null);
        when(promo.getActionJson()).thenReturn(null);

        when(promotionRepository.findActiveAt(any())).thenReturn(List.of(promo));

        Expr exprMock = mock(Expr.class);
        when(exprMock.eval(any())).thenReturn(true);
        when(objectMapper.treeToValue(any(), eq(Expr.class))).thenReturn(exprMock);

        Action actionMock = mock(Action.class);
        when(actionMock.apply(any())).thenReturn(500);
        when(objectMapper.treeToValue(any(), eq(Action.class))).thenReturn(actionMock);

        PromotionPricingService.PricingResult result = promotionPricingService.applyPromotions(order);

        // Assertions
        assertEquals(0, result.subtotalCents());
        assertEquals(500, result.discountCents());
        assertEquals(1, result.applied().size());
        assertEquals(10L, result.applied().get(0).promotionId());
        assertEquals("PromoTest", result.applied().get(0).name());
        assertEquals(500, result.applied().get(0).discountCents());
    }

}

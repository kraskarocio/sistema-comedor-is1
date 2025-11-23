package ar.uba.fi.ingsoft1.product_example.promotion.service;

import ar.uba.fi.ingsoft1.product_example.category.service.CategoryService;
import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.promotions.*;
import ar.uba.fi.ingsoft1.product_example.promotions.support.CartItemViewFromDtoBuilder;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.JsonNodeFactory;
import com.fasterxml.jackson.databind.node.ObjectNode;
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
    private ObjectMapper objectMapper;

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
                Collections.emptyList(),
                PaymentMethod.TRANSFER,
                "http//:image",
                1000f
        );

        when(viewBuilder.fromDto(order)).thenReturn(List.of());
        when(promotionRepository.findActiveAt(any())).thenReturn(List.of());

        var result = promotionPricingService.applyPromotions(order);

        assertEquals(0, result.subtotalCents());
        assertEquals(0, result.discountCents());
        assertEquals(0, result.totalCents());
        assertTrue(result.applied().isEmpty());
    }

}

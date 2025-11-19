package ar.uba.fi.ingsoft1.product_example.promotion.service;

import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryDTO;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategorySearchDTO;
import ar.uba.fi.ingsoft1.product_example.category.service.CategoryService;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;
import ar.uba.fi.ingsoft1.product_example.promotions.support.CartItemViewFromDtoBuilder;
import ar.uba.fi.ingsoft1.product_example.promotions.*;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionPricingService.*;
import ar.uba.fi.ingsoft1.product_example.fixtures.*;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.JsonNodeFactory;
import com.fasterxml.jackson.databind.node.ObjectNode;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock; import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Method;
import java.time.Clock;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Set;
import java.util.Optional;
import java.util.function.Function;


import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PromotionPricingServiceTest {

    @Mock PromotionRepository promoRepo;
    @Mock ObjectMapper mapper;
    @Mock CartItemViewFromDtoBuilder viewBuilder;
    @Mock CategoryService categoryService;
    @Mock Clock clk;

    @InjectMocks
    PromotionPricingService service;

    @BeforeEach
    void setup() {
        lenient().when(clk.instant()).thenReturn(Instant.parse("2025-11-07T12:00:00Z"));
        lenient().when(clk.getZone()).thenReturn(ZoneOffset.UTC);
    }

    @Test
    void noPromotions_noItems() throws Exception {
        OrderResponseDTO dto = mock(OrderResponseDTO.class);
        when(viewBuilder.fromDto(dto)).thenReturn(List.of());
        when(promoRepo.findActiveAt(any())).thenReturn(List.of());

        var result = service.applyPromotions(dto);

        assertEquals(0, result.subtotalCents());
        assertEquals(0, result.discountCents());
        assertEquals(0, result.totalCents());
        assertTrue(result.applied().isEmpty());
        verify(viewBuilder).fromDto(dto);
    }

    @Test
    void resolverCategoryByName() {
        CartItemView item = new CartItemView(
                1L,
                "Coca Cola", 
                CartItemView.ItemType.PRODUCT,
                1.0,
                1000,
                null
        );

        CategoryDTO categoryDTO = new CategoryDTO(5L, "BEBIDAS");
        lenient().when(categoryService.getCategories(any(CategorySearchDTO.class)))
                .thenReturn(List.of(categoryDTO));

        when(promoRepo.findActiveAt(any()))
                .thenReturn(List.of());

        var result = service.applyPromotionsToItems(List.of(item));

        assertEquals(1000, result.subtotalCents());
    }

    @Test
    void invalidJson_skipped() throws Exception {
        CartItemView item = CartItemFixture.cartItem(1000, Set.of(1L));

        Promotion p = PromotionFixture.promotion(10L, "BAD", CombiningMode.NORMAL);

        when(promoRepo.findActiveAt(any())).thenReturn(List.of(p));

        when(mapper.treeToValue(p.getWhenJson(), Expr.class))
                .thenThrow(new JsonProcessingException("bad json") {});

        var result = service.applyPromotionsToItems(List.of(item));

        assertEquals(1000, result.subtotalCents());
        assertEquals(1000, result.totalCents());
        assertTrue(result.applied().isEmpty());
    }

    @Test
    void promotionWithFalseCondition_notApplied() throws Exception {
        CartItemView item = CartItemFixture.cartItem(1000, Set.of(1L));
        
        Promotion promotion = PromotionFixture.promotion(1L, "TEST", CombiningMode.NORMAL);
        when(promoRepo.findActiveAt(any())).thenReturn(List.of(promotion));

        Expr alwaysFalse = new Expr.DayOfWeekIn(Set.of());
        Action action = new Action.FixedOff(100, null, null);

        JsonMappingFixture.stubJson(mapper, promotion, alwaysFalse, action);

        var result = service.applyPromotionsToItems(List.of(item));

        assertEquals(1000, result.totalCents());
        assertTrue(result.applied().isEmpty());
    }

    @Test
    void percentOffPromotion() throws Exception {
        CartItemView item = CartItemFixture.cartItem(1000, Set.of(1L));
        
        Promotion promotion = PromotionFixture.promotion(1L, "20PCT", CombiningMode.NORMAL);
        when(promoRepo.findActiveAt(any())).thenReturn(List.of(promotion));

        Expr alwaysTrue = ExprFixture.alwaysTrue();
        Action percentAction = new Action.PercentOff(20.0, null, null);

        JsonMappingFixture.stubJson(mapper, promotion, alwaysTrue, percentAction);

        var result = service.applyPromotionsToItems(List.of(item));

        assertEquals(1000, result.subtotalCents());
        assertEquals(200, result.discountCents());
        assertEquals(800, result.totalCents());
        assertEquals(1, result.applied().size());
    }

    @Test
    void multipleItemsSubtotalCalculation() throws Exception {
        CartItemView item1 = CartItemFixture.cartItem(1000, Set.of(1L));
        CartItemView item2 = CartItemFixture.cartItem(500, Set.of(2L));
        
        when(promoRepo.findActiveAt(any())).thenReturn(List.of());

        var result = service.applyPromotionsToItems(List.of(item1, item2));

        assertEquals(1500, result.subtotalCents());
        assertEquals(0, result.discountCents());
        assertEquals(1500, result.totalCents());
        assertTrue(result.applied().isEmpty());
    }

    @Test
    void applyPromotionsWithNullItems_returnsEmptyResult() {
        when(promoRepo.findActiveAt(any())).thenReturn(List.of());

        var result = service.applyPromotionsToItems(null);

        assertEquals(0, result.subtotalCents());
        assertEquals(0, result.discountCents());
        assertEquals(0, result.totalCents());
        assertTrue(result.applied().isEmpty());
    }

    @Test
    void actionReturnsZeroDiscount_isNotApplied() throws Exception {
        CartItemView item = CartItemFixture.cartItem(1000, Set.of(1L));
        Promotion p = PromotionFixture.promotion(1L, "ZERO", CombiningMode.NORMAL);
        when(promoRepo.findActiveAt(any())).thenReturn(List.of(p));

        Expr alwaysTrue = ExprFixture.alwaysTrue();
        Action zeroAction = new Action.FixedOff(0, null, null);
        JsonMappingFixture.stubJson(mapper, p, alwaysTrue, zeroAction);

        var result = service.applyPromotionsToItems(List.of(item));

        assertEquals(1000, result.subtotalCents());
        assertEquals(0, result.discountCents());
        assertTrue(result.applied().isEmpty());
    }

    @Test
    void comboDiscountBeatsExclusive_comboShouldWin() throws Exception {
        CartItemView item = CartItemFixture.cartItem(1000, Set.of(1L));
        
        Promotion pExclusive = PromotionFixture.promotion(1L, "EXC", CombiningMode.EXCLUSIVE);
        Promotion pNormal = PromotionFixture.promotion(2L, "NOR", CombiningMode.NORMAL);
        Promotion pStack = PromotionFixture.promotion(3L, "STK", CombiningMode.STACKABLE);

        when(promoRepo.findActiveAt(any())).thenReturn(List.of(pExclusive, pNormal, pStack));

        Expr alwaysTrue = ExprFixture.alwaysTrue();
        
        Action aExc = new Action.FixedOff(300, null, null);
        Action aNor = new Action.FixedOff(250, null, null);
        Action aStk = new Action.FixedOff(150, null, null);

        JsonMappingFixture.stubJson(mapper,pExclusive, alwaysTrue, aExc);
        JsonMappingFixture.stubJson(mapper,pNormal, alwaysTrue, aNor);
        JsonMappingFixture.stubJson(mapper,pStack, alwaysTrue, aStk);

        var result = service.applyPromotionsToItems(List.of(item));

        assertEquals(1000, result.subtotalCents());
        assertEquals(400, result.discountCents());
        assertEquals(600, result.totalCents());
        assertEquals(2, result.applied().size());
        assertTrue(result.applied().stream().anyMatch(d -> d.promotionId().equals(2L)));
        assertTrue(result.applied().stream().anyMatch(d -> d.promotionId().equals(3L)));
    }

    @Test
    void exclusiveDiscountBeatsCombo_exclusiveShouldWin() throws Exception {
        CartItemView item = CartItemFixture.cartItem(1000, Set.of(1L));
        
        Promotion pExclusive = PromotionFixture.promotion(1L, "EXC", CombiningMode.EXCLUSIVE);
        Promotion pNormal = PromotionFixture.promotion(2L, "NOR", CombiningMode.NORMAL);
        Promotion pStack = PromotionFixture.promotion(3L, "STK", CombiningMode.STACKABLE);

        when(promoRepo.findActiveAt(any())).thenReturn(List.of(pExclusive, pNormal, pStack));

        Expr alwaysTrue = ExprFixture.alwaysTrue();
        
        Action aExc = new Action.FixedOff(500, null, null);
        Action aNor = new Action.FixedOff(250, null, null);
        Action aStk = new Action.FixedOff(150, null, null);

        JsonMappingFixture.stubJson(mapper,pExclusive, alwaysTrue, aExc);
        JsonMappingFixture.stubJson(mapper,pNormal, alwaysTrue, aNor);
        JsonMappingFixture.stubJson(mapper,pStack, alwaysTrue, aStk);

        var result = service.applyPromotionsToItems(List.of(item));
				System.out.println("Applied: " + result.applied());
				System.out.println("Discount: " + result.discountCents());

        assertEquals(1000, result.subtotalCents());
        assertEquals(500, result.discountCents());
        assertEquals(500, result.totalCents());
        assertEquals(1, result.applied().size());
        assertEquals(1L, result.applied().get(0).promotionId());
    }

    @Test
    void exclusiveEqualsCombo_exclusiveWins() throws Exception {
        CartItemView item = CartItemFixture.cartItem(1000, Set.of(1L));
        
        Promotion pExclusive = PromotionFixture.promotion(1L, "EXC", CombiningMode.EXCLUSIVE);
        Promotion pNormal = PromotionFixture.promotion(2L, "NOR", CombiningMode.NORMAL);
        Promotion pStack = PromotionFixture.promotion(3L, "STK", CombiningMode.STACKABLE);

        when(promoRepo.findActiveAt(any())).thenReturn(List.of(pExclusive, pNormal, pStack));

        Expr alwaysTrue = ExprFixture.alwaysTrue();
        
        Action aExc = new Action.FixedOff(400, null, null);
        Action aNor = new Action.FixedOff(250, null, null);
        Action aStk = new Action.FixedOff(150, null, null);

        JsonMappingFixture.stubJson(mapper,pExclusive, alwaysTrue, aExc);
        JsonMappingFixture.stubJson(mapper,pNormal, alwaysTrue, aNor);
        JsonMappingFixture.stubJson(mapper,pStack, alwaysTrue, aStk);

        var result = service.applyPromotionsToItems(List.of(item));

        assertEquals(1000, result.subtotalCents());
        assertEquals(400, result.discountCents());
        assertEquals(600, result.totalCents());
        assertEquals(1, result.applied().size());
        assertEquals(1L, result.applied().get(0).promotionId());
    }

    @Test
    void totalDiscountCappedAtSubtotal() throws Exception {
        CartItemView item = CartItemFixture.cartItem(1000, Set.of(1L));
        
        Promotion pNormal = PromotionFixture.promotion(2L, "NOR", CombiningMode.NORMAL);
        Promotion pStack = PromotionFixture.promotion(3L, "STK", CombiningMode.STACKABLE);

        when(promoRepo.findActiveAt(any())).thenReturn(List.of(pNormal, pStack));

        Expr alwaysTrue = ExprFixture.alwaysTrue();
        
        Action aNor = new Action.FixedOff(800, null, null);
        Action aStk = new Action.FixedOff(300, null, null);

        JsonMappingFixture.stubJson(mapper,pNormal, alwaysTrue, aNor);
        JsonMappingFixture.stubJson(mapper,pStack, alwaysTrue, aStk);

        // combo = 800 + 300 = 1100
        // subtotal = 1000
        // Discount should be capped at 1000.

        var result = service.applyPromotionsToItems(List.of(item));

        assertEquals(1000, result.subtotalCents());
        assertEquals(1000, result.discountCents());
        assertEquals(0, result.totalCents());
        assertEquals(2, result.applied().size());
    }

    @Test
    void resolverCategoryByName_notExistingCategory_throws() {
        CartItemView item = new CartItemView(
                1L,
                "Coca Cola",
                CartItemView.ItemType.PRODUCT,
                1.0,
                1000,
                Set.of() // No category IDs
        );

        // This promotion requires category "DRINKS"
        Expr requiresCategory = new Expr.ItemInCategory(CategoryKey.byName("DRINKS"));
        Action action = new Action.FixedOff(100, null, null);
        Promotion promotion = PromotionFixture.promotion(1L, "DRINK_PROMO", CombiningMode.NORMAL);
        try {
            JsonMappingFixture.stubJson(mapper,promotion, requiresCategory, action);
        } catch (Exception e) {
            fail("json mapping failed");
        }

        // Category service finds nothing for "DRINKS"
        when(categoryService.getCategories(any(CategorySearchDTO.class))).thenReturn(List.of());
        when(promoRepo.findActiveAt(any())).thenReturn(List.of(promotion));

				assertThrows(IllegalArgumentException.class, () -> {
						service.applyPromotionsToItems(List.of(item));
				});
    }

    @Test
    void resolverCategoryById() throws Exception {
        // Item has category ID 5
        CartItemView item = CartItemFixture.cartItem(1000, Set.of(5L));

        // Promotion requires category ID 5
        Expr requiresCategory = new Expr.ItemInCategory(new CategoryKey(5L, null));
        Action action = new Action.FixedOff(100, null, null);
        Promotion promotion = PromotionFixture.promotion(1L, "CAT_PROMO", CombiningMode.NORMAL);
        JsonMappingFixture.stubJson(mapper,promotion, requiresCategory, action);

        when(promoRepo.findActiveAt(any())).thenReturn(List.of(promotion));

        var result = service.applyPromotionsToItems(List.of(item));

        // Promotion should be applied
        assertEquals(100, result.discountCents());
        assertEquals(1, result.applied().size());
        verify(categoryService, never()).getCategories(any());
    }

    @Test
    void resolverWithNullKeyReturnsNull_throws() throws Exception {
        CartItemView item = CartItemFixture.cartItem(1000, Set.of(1L));

        // This promotion has a bad category key
        Expr requiresCategory = new Expr.ItemInCategory(new CategoryKey(null, null));
        Action action = new Action.FixedOff(100, null, null);
        Promotion promotion = PromotionFixture.promotion(1L, "BAD_KEY_PROMO", CombiningMode.NORMAL);

        JsonMappingFixture.stubJson(mapper,promotion, requiresCategory, action);

        when(promoRepo.findActiveAt(any())).thenReturn(List.of(promotion));

				assertThrows(IllegalArgumentException.class, () -> {
						service.applyPromotionsToItems(List.of(item));
				});
    }

    @Test
    void safeAdd_handlesOverflow() throws Exception {
        Method safeAddMethod = PromotionPricingService.class.getDeclaredMethod("safeAdd", int.class, int.class);
        safeAddMethod.setAccessible(true);

        int result = (int) safeAddMethod.invoke(null, Integer.MAX_VALUE, 100);

        assertEquals(Integer.MAX_VALUE, result);
    }

    @Test
    void safeAdd_handlesNegativeResult() throws Exception {
        // This case is defensive, as actions shouldn't return negative discounts.
        Method safeAddMethod = PromotionPricingService.class.getDeclaredMethod("safeAdd", int.class, int.class);
        safeAddMethod.setAccessible(true);

        int result = (int) safeAddMethod.invoke(null, 100, -200);

        assertEquals(0, result);
    }
}

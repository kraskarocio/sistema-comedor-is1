package ar.uba.fi.ingsoft1.product_example.ingredient.service;

import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.fixtures.OrderFixture;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.common.IngredientConsumer;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class IngredientStockServiceTest {

    @Mock
    private IngredientRepository ingredientRepository;

    @Mock
    private ar.uba.fi.ingsoft1.product_example.products.ProductRepository productRepository;

    @Mock
    private ar.uba.fi.ingsoft1.product_example.combos.ComboRepository comboRepository;

    @InjectMocks
    private IngredientStockService service;

    private Order order;

    @BeforeEach
    void setup() {
        order = OrderFixture.orderEntity(1L, null);
    }

    @Test
    void discountIngredientsForOrder_reducesIngredientStock() {
        IngredientConsumer productMock = mock(Product.class);
        doAnswer(invocation -> {
            Map<Long, Double> totals = invocation.getArgument(0);
            double qty = invocation.getArgument(1);
            totals.put(1L, qty * 2);
            return null;
        }).when(productMock).accumulateIngredients(anyMap(), anyDouble());

				OrderItem item = mock(OrderItem.class, withSettings().extraInterfaces(IngredientConsumer.class));
				when(item.getType()).thenReturn("PRODUCT");
				when(item.getReferenceId()).thenReturn(1L);
				when(item.getQuantity()).thenReturn(2.0);
				order.addItem(item);

				when(productRepository.findById(1L)).thenReturn(Optional.of((Product) productMock));

        Ingredient ingredient = new Ingredient();
        ingredient.setId(1L);
        ingredient.setStock(10);
        when(ingredientRepository.findById(1L)).thenReturn(Optional.of(ingredient));

        service.discountIngredientsForOrder(order);

        assertEquals(6, ingredient.getStock());
        verify(ingredientRepository).save(ingredient);
    }

    @Test
    void validateIngredientsAvailability_returnsInsufficientIngredients() {
        IngredientConsumer productMock = mock(Product.class);
        doAnswer(invocation -> {
            Map<Long, Double> totals = invocation.getArgument(0);
            totals.put(1L, 10.0);
            return null;
        }).when(productMock).accumulateIngredients(anyMap(), anyDouble());

        OrderItem item = mock(OrderItem.class, withSettings().extraInterfaces(IngredientConsumer.class));
				when(item.getType()).thenReturn("PRODUCT");
				when(item.getReferenceId()).thenReturn(1L);
        order.addItem(item);

        when(productRepository.findById(anyLong())).thenReturn(Optional.of((Product) productMock));

        Ingredient ingredient = new Ingredient();
        ingredient.setId(1L);
        ingredient.setStock(5);
        when(ingredientRepository.findById(1L)).thenReturn(Optional.of(ingredient));

        List<Ingredient> insufficient = service.validateIngredientsAvailability(order);

        assertEquals(1, insufficient.size());
        assertEquals(ingredient, insufficient.get(0));
    }

    @Test
    void discountIngredientsForOrder_withCombo_reducesStock() {
        IngredientConsumer comboMock = mock(Combo.class);
        doAnswer(invocation -> {
            Map<Long, Double> totals = invocation.getArgument(0);
            totals.put(2L, 5.0);
            return null;
        }).when(comboMock).accumulateIngredients(anyMap(), anyDouble());

        OrderItem item = mock(OrderItem.class, withSettings().extraInterfaces(IngredientConsumer.class));
				when(item.getType()).thenReturn("COMBO");
				when(item.getReferenceId()).thenReturn(1L);
        order.addItem(item);

        when(comboRepository.findById(anyLong())).thenReturn(Optional.of((Combo) comboMock));

        Ingredient ingredient = new Ingredient();
        ingredient.setId(2L);
        ingredient.setStock(10);
        when(ingredientRepository.findById(2L)).thenReturn(Optional.of(ingredient));

        service.discountIngredientsForOrder(order);

        assertEquals(5, ingredient.getStock());
        verify(ingredientRepository).save(ingredient);
    }

    @Test
    void validateIngredientsAvailability_withSufficientStock_returnsEmpty() {
        IngredientConsumer productMock = mock(Product.class);
        doAnswer(invocation -> {
            Map<Long, Double> totals = invocation.getArgument(0);
            totals.put(1L, 3.0);
            return null;
        }).when(productMock).accumulateIngredients(anyMap(), anyDouble());

        OrderItem item = mock(OrderItem.class, withSettings().extraInterfaces(IngredientConsumer.class));
				when(item.getType()).thenReturn("PRODUCT");
				when(item.getReferenceId()).thenReturn(1L);
        order.addItem(item);

        when(productRepository.findById(anyLong())).thenReturn(Optional.of((Product) productMock));

        Ingredient ingredient = new Ingredient();
        ingredient.setId(1L);
        ingredient.setStock(10);
        when(ingredientRepository.findById(1L)).thenReturn(Optional.of(ingredient));

        List<Ingredient> insufficient = service.validateIngredientsAvailability(order);

        assertTrue(insufficient.isEmpty());
    }

		@Test
    void discountIngredientsForOrder_ingredientNotFound_throwsException() {
        IngredientConsumer productMock = mock(Product.class);
        doAnswer(invocation -> {
            Map<Long, Double> totals = invocation.getArgument(0);
            totals.put(99L, 1.0);
            return null;
        }).when(productMock).accumulateIngredients(anyMap(), anyDouble());

        OrderItem item = mock(OrderItem.class, withSettings().extraInterfaces(IngredientConsumer.class));
				when(item.getType()).thenReturn("PRODUCT");
				when(item.getReferenceId()).thenReturn(99L);
        order.addItem(item);

        when(productRepository.findById(anyLong())).thenReturn(Optional.of((Product) productMock));
        when(ingredientRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> service.discountIngredientsForOrder(order));
    }
}

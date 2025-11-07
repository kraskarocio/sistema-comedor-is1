package ar.uba.fi.ingsoft1.product_example.orders.service;

import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.service.IngredientStockService;
import ar.uba.fi.ingsoft1.product_example.orders.OrderRepository;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemType;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.common.exception.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OrderServiceTest {

    @Mock
    private ProductRepository productRepository;
    @Mock
    private ComboRepository comboRepository;
    @Mock
    private OrderRepository orderRepository;
    @Mock
    private IngredientStockService ingredientStockService;

    @InjectMocks
    private OrderService orderService;

    private User user;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        user = new User();
        user.setId(1L);
    }

    @Test
    void createOrder_withProductAndCombo_success() {
        OrderItemRequestDTO productItem = new OrderItemRequestDTO(1L, OrderItemType.PRODUCT, 2.0);
        OrderItemRequestDTO comboItem = new OrderItemRequestDTO(2L, OrderItemType.COMBO, 1.0);

        when(productRepository.findById(1L)).thenReturn(Optional.of(new Product()));
        when(comboRepository.findById(2L)).thenReturn(Optional.of(new Combo()));
        when(ingredientStockService.validateIngredientsAvailability(any())).thenReturn(true);
        when(orderRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        Order order = orderService.createOrder(user, List.of(productItem, comboItem));

        assertEquals(2, order.getItems().size());
        verify(orderRepository).save(order);
    }

    @Test
    void createOrder_insufficientIngredients_throws() {
        OrderItemRequestDTO productItem = new OrderItemRequestDTO(1L, OrderItemType.PRODUCT, 2.0);

        when(productRepository.findById(1L)).thenReturn(Optional.of(new Product()));
        when(ingredientStockService.validateIngredientsAvailability(any())).thenReturn(false);

        assertThrows(InsufficientIngredientsException.class, () ->
                orderService.createOrder(user, List.of(productItem)));
    }

    @Test
    void advanceOrderState_transitionsCorrectly() {
        Order order = new Order(user);
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        orderService.advanceOrderState(1L);

        assertEquals(OrderStatus.IN_PREPARATION, order.getStatus());
        verify(orderRepository).save(order);
    }

    @Test
    void cancelUserOrder_pendingState_success() {
        Order order = new Order(user);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        orderService.cancelUserOrder(user, 1L);

        assertEquals(OrderStatus.CANCELED, order.getStatus());
        verify(orderRepository).save(order);
    }


    @Test
    void getUsersOrderById_notOwned_throws() {
        User other = new User();
        other.setId(2L);
        Order order = new Order(other);

        when(orderRepository.findByIdAndUserId(1L, user.getId())).thenReturn(Optional.empty());
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        assertThrows(OrderNotOwnedException.class, () -> orderService.getUsersOrderById(user, 1L));
    }

    @Test
    void getUsersOrderById_notFound_throws() {
        when(orderRepository.findByIdAndUserId(1L, user.getId())).thenReturn(Optional.empty());
        when(orderRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(OrderNotFoundException.class, () -> orderService.getUsersOrderById(user, 1L));
    }
}

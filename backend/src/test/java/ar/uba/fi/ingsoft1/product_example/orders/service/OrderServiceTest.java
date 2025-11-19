package ar.uba.fi.ingsoft1.product_example.orders.service;

import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.ingredient.service.IngredientStockService;
import ar.uba.fi.ingsoft1.product_example.orders.OrderRepository;
import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemType;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.common.exception.*;

import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OrderServiceTest {

    @Mock private ProductRepository productRepository;
    @Mock private ComboRepository comboRepository;
    @Mock private OrderRepository orderRepository;
    @Mock private IngredientStockService ingredientStockService;
    @Mock private UserRepository userRepository;

    @InjectMocks private OrderService orderService;

    private User user;
    private JwtUserDetails principal;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);

        user = new User();
        user.setId(1L);
        user.setUsername("testUser");

        principal = new JwtUserDetails("testUser", "ROLE_USER");

        when(userRepository.findByUsername("testUser"))
                .thenReturn(Optional.of(user));
    }

    @Test
    void createOrder_withProductAndCombo_success() {

        OrderItemRequestDTO productItem = new OrderItemRequestDTO(1L, OrderItemType.PRODUCT, 2.0);
        OrderItemRequestDTO comboItem = new OrderItemRequestDTO(2L, OrderItemType.COMBO, 1.0);

        OrderRequestDTO request = new OrderRequestDTO(
                PaymentMethod.CASH,
                null,
                List.of(productItem, comboItem),
                100f
        );

        Product product = new Product();
        product.setId(1L);

        Combo combo = new Combo();
        combo.setId(2L);

        when(productRepository.findAllById(List.of(1L))).thenReturn(List.of(product));
        when(comboRepository.findAllById(List.of(2L))).thenReturn(List.of(combo));
        when(ingredientStockService.validateIngredientsAvailability(any()))
                .thenReturn((List<Ingredient>) Map.of());
        when(orderRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        Order order = orderService.createOrder(principal, request);

        assertEquals(2, order.getItems().size());
        verify(orderRepository).save(order);
    }

    @Test
    void createOrder_insufficientIngredients_throws() {
        OrderItemRequestDTO productItem = new OrderItemRequestDTO(1L, OrderItemType.PRODUCT, 2.0);

        OrderRequestDTO request = new OrderRequestDTO(
                PaymentMethod.CASH,
                null,
                List.of(productItem),
                100f
        );
        Product product = new Product();
        product.setId(1L);

        when(productRepository.findAllById(List.of(1L))).thenReturn(List.of(product));
        when(comboRepository.findAllById(any())).thenReturn(List.of());
        when(ingredientStockService.validateIngredientsAvailability(any()))
                .thenReturn((List<Ingredient>) Map.of("tomato", 2.0));

        assertThrows(InsufficientIngredientsException.class,
                () -> orderService.createOrder(principal, request));
    }

    @Test
    void advanceOrderState_transitionsCorrectly() {
        OrderRequestDTO dto = new OrderRequestDTO(
                PaymentMethod.CASH,
                null,
                List.of(),
                0f
        );
        Order order = new Order(user, dto);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        orderService.advanceOrderState(1L);

        assertEquals(OrderStatus.IN_PREPARATION, order.getStatus());
        verify(orderRepository).save(order);
    }

    @Test
    void cancelUserOrder_pendingState_success() {
        OrderRequestDTO dto = new OrderRequestDTO(
                PaymentMethod.CASH,
                null,
                List.of(),
                0f
        );
        Order order = new Order(user, dto);

        when(userRepository.findByUsername("testUser")).thenReturn(Optional.of(user));
        JwtUserDetails principal = new JwtUserDetails("testUser", "ROLE_USER");

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        orderService.cancelUserOrder(principal, 1L);

        assertEquals(OrderStatus.CANCELED, order.getStatus());
        verify(orderRepository).save(order);
    }

    @Test
    void getUsersOrderById_notOwned_throws() {
        User other = new User();
        other.setId(999L);
        other.setUsername("other");

        OrderRequestDTO dtoForOther = new OrderRequestDTO(
                PaymentMethod.CASH,
                null,
                List.of(),
                0f
        );
        Order order = new Order(other, dtoForOther);

        JwtUserDetails principal = new JwtUserDetails("testUser", "ROLE_USER");
        when(userRepository.findByUsername("testUser")).thenReturn(Optional.of(user));

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        assertThrows(OrderNotOwnedException.class,
                () -> orderService.getUsersOrderById(principal, 1L));
    }

    @Test
    void getUsersOrderById_notFound_throws() {
        when(orderRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(OrderNotFoundException.class,
                () -> orderService.getUsersOrderById(principal, 1L));
    }
}

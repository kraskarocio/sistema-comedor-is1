package ar.uba.fi.ingsoft1.product_example.orders.service;

import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.ingredient.service.IngredientStockService;
import ar.uba.fi.ingsoft1.product_example.orders.OrderRepository;
import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.CreatedState;
import ar.uba.fi.ingsoft1.product_example.common.exception.*;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;
import ar.uba.fi.ingsoft1.product_example.fixtures.ComboFixture;
import ar.uba.fi.ingsoft1.product_example.fixtures.OrderFixture;
import ar.uba.fi.ingsoft1.product_example.fixtures.OrderItemFixture;
import ar.uba.fi.ingsoft1.product_example.fixtures.OrderRequestFixture;
import ar.uba.fi.ingsoft1.product_example.fixtures.ProductFixture;
import ar.uba.fi.ingsoft1.product_example.fixtures.UserFixture;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.authentication.TestingAuthenticationToken;

import java.util.Collections;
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
		@Mock
		private UserRepository userRepository;

    @InjectMocks private OrderService orderService;

    private User user;
		private JwtUserDetails principal;
		private TestingAuthenticationToken auth;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
				var bundle = UserFixture.bundle("juan", 1L);

				user = bundle.user();
				principal = bundle.principal();
				auth = bundle.auth();
    }

    @Test
    void createOrder_withProductAndCombo_success() {
				OrderItemRequestDTO productItem = OrderItemFixture.productItem(1L, 2.0);
				OrderItemRequestDTO comboItem   = OrderItemFixture.comboItem(2L, 1.0);

				when(productRepository.findAllById(List.of(1L)))
						.thenReturn(List.of(ProductFixture.productEntity(1L, "P1")));

				when(comboRepository.findAllById(List.of(2L)))
						.thenReturn(List.of(ComboFixture.comboEntity(2L, "C1")));

        when(ingredientStockService.validateIngredientsAvailability(any())).thenReturn(Collections.emptyList());
        when(orderRepository.save(any())).thenAnswer(i -> i.getArgument(0));
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));

				OrderRequestDTO request = OrderRequestFixture.orderRequest(List.of(productItem, comboItem));

        Order order = orderService.createOrder(principal, request);

        assertEquals(2, order.getItems().size());
        verify(orderRepository).save(order);
    }

    @Test
    void createOrder_insufficientIngredients_throws() {
				OrderItemRequestDTO productItem = OrderItemFixture.productItem(1L, 2.0);

				when(productRepository.findAllById(List.of(1L)))
						.thenReturn(List.of(ProductFixture.productEntity(1L, "P1")));
				when(ingredientStockService.validateIngredientsAvailability(any()))
            .thenReturn(List.of(mock(Ingredient.class)));
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));

				OrderRequestDTO orderRequest = OrderRequestFixture.orderRequest(List.of(productItem));

        assertThrows(InsufficientIngredientsException.class, () ->
                orderService.createOrder(principal, orderRequest));
    }

    @Test
    void advanceCreatedState_transitionsCorrectly() {
        Order order = OrderFixture.orderEntity(1L, user);
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        orderService.advanceOrderState(1L);

        assertEquals(OrderStatus.PAID, order.getStatus());
        verify(orderRepository).save(order);
    }

    @Test
    void cancelUserOrder_createdState_success() {
        Order order = OrderFixture.orderEntity(1L, user);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));

        orderService.cancelUserOrder(principal, 1L);

        assertEquals(OrderStatus.CANCELED, order.getStatus());
        verify(orderRepository).save(order);
    }

    @Test
    void advancePaidState_transitionsCorrectly() {
        Order order = OrderFixture.orderPaid(1L, user);
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        orderService.advanceOrderState(1L);

        assertEquals(OrderStatus.IN_PREPARATION, order.getStatus());
        verify(orderRepository).save(order);
    }

    @Test
    void cancelUserOrder_paidState_throws() {
        Order order = OrderFixture.orderPaid(1L, user);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));

        assertThrows(OrderCannotBeCancelledException.class, () -> orderService.cancelUserOrder(principal, 1L));
    }

    @Test
    void advanceInPreparationState_transitionsCorrectly() {
        Order order = OrderFixture.orderInPreparation(1L, user);
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        orderService.advanceOrderState(1L);

        assertEquals(OrderStatus.READY, order.getStatus());
        verify(orderRepository).save(order);
    }

    @Test
    void cancelUserOrder_inPreparationState_throws() {
        Order order = OrderFixture.orderInPreparation(1L, user);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));

        assertThrows(OrderCannotBeCancelledException.class, () -> orderService.cancelUserOrder(principal, 1L));
    }

    @Test
    void advanceReadyState_transitionsCorrectly() {
        Order order = OrderFixture.orderReady(1L, user);
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        orderService.advanceOrderState(1L);

        assertEquals(OrderStatus.DELIVERED, order.getStatus());
        verify(orderRepository).save(order);
    }

    @Test
    void cancelUserOrder_readyState_throws() {
        Order order = OrderFixture.orderReady(1L, user);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));

        assertThrows(OrderCannotBeCancelledException.class, () -> orderService.cancelUserOrder(principal, 1L));
    }

    @Test
    void advanceDeliveredState_throws() {
        Order order = OrderFixture.orderDelivered(1L, user);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));

        assertThrows(OrderCannotBeCancelledException.class, () -> orderService.cancelUserOrder(principal, 1L));
    }

    @Test
    void cancelUserOrder_deliveredState_throws() {
        Order order = OrderFixture.orderDelivered(1L, user);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));

        assertThrows(OrderCannotBeCancelledException.class, () -> orderService.cancelUserOrder(principal, 1L));
    }


    @Test
    void getUsersOrderById_notOwned_throws() {
				var otherUserFixture = UserFixture.bundle("juan2", 2L);
        User other = otherUserFixture.user();
				Order order = OrderFixture.orderEntity(1L, other);

        when(userRepository.findByUsername(user.username())).thenReturn(Optional.of(user));
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        assertThrows(OrderNotOwnedException.class, () -> orderService.getUsersOrderById(principal, 1L));
    }

    @Test
    void getUsersOrderById_notFound_throws() {
        when(userRepository.findByUsername(user.username())).thenReturn(Optional.of(user));
        when(orderRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(OrderNotFoundException.class, () -> orderService.getUsersOrderById(principal, 1L));
    }
}

package ar.uba.fi.ingsoft1.product_example.orders.service;

import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.ingredient.service.IngredientStockService;
import ar.uba.fi.ingsoft1.product_example.orders.OrderRepository;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderItemResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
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
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.data.domain.Sort;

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

		@Test
		void toOrderItemResponseDTO_productAndCombo_success() {
				var product = ProductFixture.productEntity(1L, "P1");
				var combo = ComboFixture.comboEntity(2L, "C1");
				var productItem = OrderItem.fromProduct(1L, 2.0);
				var comboItem = OrderItem.fromCombo(2L, 3.0);

				when(productRepository.findById(1L)).thenReturn(Optional.of(product));
				when(comboRepository.findById(2L)).thenReturn(Optional.of(combo));

				OrderItemResponseDTO dto1 = orderService.toOrderItemResponseDTO(productItem);
				OrderItemResponseDTO dto2 = orderService.toOrderItemResponseDTO(comboItem);

				assertEquals("P1", dto1.name());
				assertEquals("C1", dto2.name());
		}

		@Test
		void toOrderResponseDTO_success() {
				var order = OrderFixture.orderEntity(1L, user);
				OrderItem item = OrderItem.fromProduct(1L, 2.0);
				order.getItems().add(item);
				when(productRepository.findById(1L)).thenReturn(Optional.of(ProductFixture.productEntity(1L, "P1")));

				OrderResponseDTO dto = orderService.toOrderResponseDTO(order);

				assertEquals(order.getId(), dto.id());
				assertEquals(1, dto.items().size());
				assertEquals("P1", dto.items().get(0).name());
		}

		@Test
		void getOrdersByUserPageable_success() {
				Order order = OrderFixture.orderEntity(1L, user);
				when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));
				when(orderRepository.findByUserId(user.getId(), PageRequest.of(0, 10, Sort.by("createdAt").ascending())))
						.thenReturn(new PageImpl<>(List.of(order)));

				var page = orderService.getOrdersByUserPageable(principal, 0, 10, "asc");

				assertEquals(1, page.getTotalElements());
		}

		@Test
		void getOrdersPaginated_success() {
				Order order1 = OrderFixture.orderEntity(1L, user);
				Order order2 = OrderFixture.orderEntity(2L, user);

				when(orderRepository.findAll(PageRequest.of(0, 10, Sort.by("createdAt").ascending())))
								.thenReturn(new PageImpl<>(List.of(order1, order2)));

				var page = orderService.getOrdersPaginated(0, 10);

				assertEquals(2, page.getTotalElements());
				assertEquals(order1.getId(), page.getContent().get(0).id());
				assertEquals(order2.getId(), page.getContent().get(1).id());
		}

		@Test
		void getOrdersByUser_success() {
				Order order1 = OrderFixture.orderEntity(1L, user);
				Order order2 = OrderFixture.orderEntity(2L, user);

				when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));
				when(orderRepository.findByUserId(user.getId()))
								.thenReturn(List.of(order1, order2));

				var orders = orderService.getOrdersByUser(principal);

				assertEquals(2, orders.size());
				assertEquals(order1.getId(), orders.get(0).id());
				assertEquals(order2.getId(), orders.get(1).id());
		}

		@Test
		void getOrderById_found_success() {
				Order order = OrderFixture.orderEntity(1L, user);

				when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

				Order result = orderService.getOrderById(1L);

				assertEquals(order.getId(), result.getId());
		}

		@Test
		void getOrderById_notFound_throws() {
				when(orderRepository.findById(1L)).thenReturn(Optional.empty());

				assertThrows(OrderNotFoundException.class, () -> orderService.getOrderById(1L));
		}

		@Test
		void getAllOrders_success() {
				Order order1 = OrderFixture.orderEntity(1L, user);
				Order order2 = OrderFixture.orderEntity(2L, user);

				when(orderRepository.findAll()).thenReturn(List.of(order1, order2));

				var orders = orderService.getAllOrders();

				assertEquals(2, orders.size());
				assertEquals(order1.getId(), orders.get(0).id());
				assertEquals(order2.getId(), orders.get(1).id());
		}
}

package ar.uba.fi.ingsoft1.product_example.orders.controller;

import org.springframework.security.authentication.TestingAuthenticationToken;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;
import ar.uba.fi.ingsoft1.product_example.fixtures.OrderFixture;
import ar.uba.fi.ingsoft1.product_example.fixtures.UserFixture;
import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemType;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderItemResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemType;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.orders.service.OrderService;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jdk8.Jdk8Module;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.mockito.MockitoAnnotations;


import org.apache.catalina.mapper.Mapper;
import org.hibernate.mapping.Any;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.data.domain.*;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import static org.mockito.Mockito.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(OrderRestController.class)
class OrderRestControllerTest {

		@Mock
    private OrderService orderService;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private OrderRestController controller;

    private MockMvc mockMvc;
    private ObjectMapper mapper;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
        mapper = new ObjectMapper();
    }

		@Test
		void createOrder_success() throws Exception {
				var userFixture = UserFixture.bundle("juan", 1L);


				Order mockOrder = OrderFixture.orderEntity(1L, userFixture.user());

				when(orderService.createOrder(any(JwtUserDetails.class), any())).thenReturn(mockOrder);

				mockMvc.perform(post("/orders")
												.with(authentication(userFixture.auth()))
												.contentType(MediaType.APPLICATION_JSON)
												.content("{\"items\": [{\"productId\":1, \"quantity\":2}]}"))
								.andExpect(status().isCreated())
								.andExpect(jsonPath("$.id").value(100L));
		}


    @Test
    void getAllOrders_success() throws Exception {
        OrderItemResponseDTO itemDto = new OrderItemResponseDTO(
                1L,
                10L,
                "PRODUCT",
                2.0,
                "Producto 1"
        );
        OrderResponseDTO dto = new OrderResponseDTO(1L, 1L, null, new Timestamp(System.currentTimeMillis()), List.of(itemDto));
        when(orderService.getAllOrders()).thenReturn(List.of(dto));

        mockMvc.perform(get("/orders"))
                .andExpect(status().isOk())
                .andExpect(content().json(mapper.writeValueAsString(List.of(dto))));
    }

    @Test
    void getOrderById_success() throws Exception {
        Long orderId = 1L;
				var mockUser = UserFixture.bundle("juan", 1L).user();
        Order mockOrder = OrderFixture.orderEntity(1L, mockUser);
        OrderItemResponseDTO itemDto = new OrderItemResponseDTO(
                1L,
                10L,
                "PRODUCT",
                2.0,
                "Producto 1"
        );
        when(orderService.getOrderById(orderId)).thenReturn(mockOrder);

        OrderResponseDTO dto = new OrderResponseDTO(1L, 1L, null, new Timestamp(System.currentTimeMillis()), List.of(itemDto));
        when(orderService.toOrderResponseDTO(mockOrder)).thenReturn(dto);

        mockMvc.perform(get("/orders/{id}", orderId))
                .andExpect(status().isOk())
                .andExpect(content().json(mapper.writeValueAsString(dto)));
    }

    @Test
    void getUserOrders_success() throws Exception {
        OrderItemResponseDTO itemDto = new OrderItemResponseDTO(
                1L,
                10L,
                "PRODUCT",
                2.0,
                "Producto 1"
        );

				var userFixture = UserFixture.bundle("juan", 1L);

        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(userFixture.user()));

        OrderResponseDTO dto = new OrderResponseDTO(1L, 1L, null, new Timestamp(System.currentTimeMillis()), List.of(itemDto));
        when(orderService.getOrdersByUser(any(JwtUserDetails.class))).thenReturn(List.of(dto));

        mockMvc.perform(get("/orders/my_orders")
						.with(authentication(userFixture.auth())))
                .andExpect(status().isOk())
                .andExpect(content().json(mapper.writeValueAsString(List.of(dto))));
    }

    @Test
    void getUserOrdersPageable_success() throws Exception {
				var userFixture = UserFixture.bundle("juan", 1L);

        OrderItemResponseDTO itemDto = new OrderItemResponseDTO(
                1L,
                10L,
                "PRODUCT",
                2.0,
                "Producto 1"
        );

        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(userFixture.user()));

        OrderResponseDTO dto = new OrderResponseDTO(1L, 1L, null, new Timestamp(System.currentTimeMillis()), List.of(itemDto));
        Page<OrderResponseDTO> page = new PageImpl<>(List.of(dto), PageRequest.of(0, 10), 1);
        when(orderService.getOrdersByUserPageable(any(JwtUserDetails.class), 0, 10, "asc")).thenReturn(page);

        mockMvc.perform(get("/orders/my_orders/pageable")
						.with(authentication(userFixture.auth())))
                .andExpect(status().isOk())
                .andExpect(content().json(mapper.writeValueAsString(page)));
    }

    @Test
    void getUserOrderById_success() throws Exception {
				var userFixture = UserFixture.bundle("juan", 1L);

        OrderItemResponseDTO itemDto = new OrderItemResponseDTO(
                1L,
                10L,
                "PRODUCT",
                2.0,
                "Producto 1"
        );
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(userFixture.user()));

        Long orderId = 1L;

				Order mockOrder = OrderFixture.orderEntity(1L, userFixture.user());

        when(orderService.getUsersOrderById(any(JwtUserDetails.class), orderId)).thenReturn(mockOrder);

        OrderResponseDTO dto = new OrderResponseDTO(1L, 1L, null, new Timestamp(System.currentTimeMillis()), List.of(itemDto));
        when(orderService.toOrderResponseDTO(mockOrder)).thenReturn(dto);

        mockMvc.perform(get("/orders/my_orders/{id}", orderId)
						.with(authentication(userFixture.auth())))
                .andExpect(status().isOk())
                .andExpect(content().json(mapper.writeValueAsString(dto)));
    }

    @Test
    void cancelUserOrder_success() throws Exception {
				var userFixture = UserFixture.bundle("juan", 1L);

        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(userFixture.user()));

        Long orderId = 1L;

        doNothing().when(orderService).cancelUserOrder(userFixture.principal(), orderId);

        mockMvc.perform(patch("/orders/my_orders/{id}/cancel", orderId)
						.with(authentication(userFixture.auth())))
                .andExpect(status().isNoContent());
    }

    @Test
    void advanceOrderState_success() throws Exception {
        Long orderId = 1L;
        doNothing().when(orderService).advanceOrderState(orderId);

        mockMvc.perform(patch("/orders/{id}/advance", orderId))
                .andExpect(status().isNoContent());
    }

    @Test
    void getOrdersPaginated_success() throws Exception {
        OrderItemResponseDTO itemDto = new OrderItemResponseDTO(
                1L,
                10L,
                "PRODUCT",
                2.0,
                "Producto 1"
        );
        Page<OrderResponseDTO> page = new PageImpl<>(List.of(
                new OrderResponseDTO(1L, 1L, null, new Timestamp(System.currentTimeMillis()), List.of(itemDto))
        ), PageRequest.of(0, 10), 1);

        when(orderService.getOrdersPaginated(0, 10)).thenReturn(page);

        mockMvc.perform(get("/orders/pageable"))
                .andExpect(status().isOk())
                .andExpect(content().json(mapper.writeValueAsString(page)));
    }
}

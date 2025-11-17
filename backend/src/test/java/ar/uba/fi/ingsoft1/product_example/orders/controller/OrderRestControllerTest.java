package ar.uba.fi.ingsoft1.product_example.orders.controller;

import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderItemResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemType;
import ar.uba.fi.ingsoft1.product_example.orders.service.OrderService;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.security.Principal;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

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
    @WithMockUser(username = "juan")
    void createOrder_success() throws Exception {
        User mockUser = new User();
        mockUser.setId(1L);
        mockUser.setUsername("juan");

        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(mockUser));

        Order mockOrder = mock(Order.class);
        when(mockOrder.getId()).thenReturn(100L);
        when(orderService.createOrder(any(User.class), any())).thenReturn(mockOrder);

        mockMvc.perform(post("/orders")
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
        Order mockOrder = new Order();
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
        Principal principal = () -> "juan";
        OrderItemResponseDTO itemDto = new OrderItemResponseDTO(
                1L,
                10L,
                "PRODUCT",
                2.0,
                "Producto 1"
        );
        User mockUser = new User();
        mockUser.setId(1L);
        mockUser.setUsername("juan");
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(mockUser));

        OrderResponseDTO dto = new OrderResponseDTO(1L, 1L, null, new Timestamp(System.currentTimeMillis()), List.of(itemDto));
        when(orderService.getOrdersByUser(mockUser)).thenReturn(List.of(dto));

        mockMvc.perform(get("/orders/my_orders").principal(principal))
                .andExpect(status().isOk())
                .andExpect(content().json(mapper.writeValueAsString(List.of(dto))));
    }

    @Test
    void getUserOrdersPageable_success() throws Exception {
        Principal principal = () -> "juan";
        OrderItemResponseDTO itemDto = new OrderItemResponseDTO(
                1L,
                10L,
                "PRODUCT",
                2.0,
                "Producto 1"
        );
        User mockUser = new User();
        mockUser.setId(1L);
        mockUser.setUsername("juan");
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(mockUser));

        OrderResponseDTO dto = new OrderResponseDTO(1L, 1L, null, new Timestamp(System.currentTimeMillis()), List.of(itemDto));
        Page<OrderResponseDTO> page = new PageImpl<>(List.of(dto), PageRequest.of(0, 10), 1);
        when(orderService.getOrdersByUserPageable(mockUser, 0, 10, "asc")).thenReturn(page);

        mockMvc.perform(get("/orders/my_orders/pageable").principal(principal))
                .andExpect(status().isOk())
                .andExpect(content().json(mapper.writeValueAsString(page)));
    }

    @Test
    void getUserOrderById_success() throws Exception {
        Principal principal = () -> "juan";
        OrderItemResponseDTO itemDto = new OrderItemResponseDTO(
                1L,
                10L,
                "PRODUCT",
                2.0,
                "Producto 1"
        );
        User mockUser = new User();
        mockUser.setId(1L);
        mockUser.setUsername("juan");
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(mockUser));

        Long orderId = 1L;
        Order mockOrder = new Order();
        when(orderService.getUsersOrderById(mockUser, orderId)).thenReturn(mockOrder);

        OrderResponseDTO dto = new OrderResponseDTO(1L, 1L, null, new Timestamp(System.currentTimeMillis()), List.of(itemDto));
        when(orderService.toOrderResponseDTO(mockOrder)).thenReturn(dto);

        mockMvc.perform(get("/orders/my_orders/{id}", orderId).principal(principal))
                .andExpect(status().isOk())
                .andExpect(content().json(mapper.writeValueAsString(dto)));
    }

    @Test
    void cancelUserOrder_success() throws Exception {
        Principal principal = () -> "juan";

        User mockUser = new User();
        mockUser.setId(1L);
        mockUser.setUsername("juan");
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(mockUser));

        Long orderId = 1L;

        doNothing().when(orderService).cancelUserOrder(mockUser, orderId);

        mockMvc.perform(patch("/orders/my_orders/{id}/cancel", orderId).principal(principal))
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

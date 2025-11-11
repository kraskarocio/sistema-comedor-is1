package ar.uba.fi.ingsoft1.product_example.orders.controller;

import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemType;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderItemResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.orders.service.OrderService;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jdk8.Jdk8Module;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.sql.Timestamp;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(OrderRestController.class)
class OrderRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private OrderService orderService;

    @MockBean
    private UserRepository userRepository;

    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new Jdk8Module());
        objectMapper.registerModule(new JavaTimeModule());
    }

    @Test
    @WithMockUser(username = "juan")
    void createOrder_success() throws Exception {
        // DTOs de request
        List<OrderItemRequestDTO> items = List.of(
                new OrderItemRequestDTO(1L, OrderItemType.PRODUCT, 2.0),
                new OrderItemRequestDTO(2L, OrderItemType.PRODUCT, 3.0)
        );

        // Convertimos a JSON para el body
        String jsonContent = objectMapper.writeValueAsString(items);

        // Usuario mock
        User mockUser = new User();
        mockUser.setId(1L);
        mockUser.setUsername("juan");

        when(userRepository.findByUsername("juan")).thenReturn(java.util.Optional.of(mockUser));

        // Order mock
        Order mockOrder = new Order(mockUser);
        mockOrder.setId(100L);
        mockOrder.setStatus(OrderStatus.PENDING);
        mockOrder.setCreatedAt(new Timestamp(System.currentTimeMillis()));

        // Items mock para el response DTO
        List<OrderItemResponseDTO> itemResponses = List.of(
                new OrderItemResponseDTO(1L, 101L, "PRODUCT", 2.0, "Producto A"),
                new OrderItemResponseDTO(2L, 102L, "PRODUCT", 3.0, "Producto B")
        );

        OrderResponseDTO responseDTO = new OrderResponseDTO(
                mockOrder.getId(),
                mockUser.getId(),
                mockOrder.getStatus(),
                mockOrder.getCreatedAt(),
                itemResponses
        );

        when(orderService.createOrder(mockUser, items)).thenReturn(mockOrder);
        when(orderService.toOrderResponseDTO(mockOrder)).thenReturn(responseDTO);

        // Ejecutamos el request
        mockMvc.perform(post("/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonContent))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(100))
                .andExpect(jsonPath("$.userId").value(1))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.items[0].itemId").value(1))
                .andExpect(jsonPath("$.items[0].type").value("PRODUCT"))
                .andExpect(jsonPath("$.items[0].quantity").value(2.0))
                .andExpect(jsonPath("$.items[1].itemId").value(2))
                .andExpect(jsonPath("$.items[1].type").value("PRODUCT"))
                .andExpect(jsonPath("$.items[1].quantity").value(3.0));
    }
}

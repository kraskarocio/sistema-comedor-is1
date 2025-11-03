package ar.uba.fi.ingsoft1.product_example.orders.dto;

import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;

import java.sql.Timestamp;
import java.util.List;

public record OrderResponseDTO(
    Long id,
    Long userId,
    OrderStatus status,
    Timestamp createdAt,
    List<OrderItemResponseDTO> items
) {
    public OrderResponseDTO(Order order) {
        this(
            order.getId(),
            order.getUser().getId(),
            order.getStatus(),
            order.getCreatedAt(),
            order.getItems().stream()
                .map(OrderItemResponseDTO::new)
                .toList()
        );
    }
}
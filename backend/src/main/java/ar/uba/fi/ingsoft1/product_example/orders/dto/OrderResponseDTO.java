package ar.uba.fi.ingsoft1.product_example.orders.dto;

import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;

import java.sql.Timestamp;
import java.util.List;

public record OrderResponseDTO(
    Long id,
    Long userId,
    OrderStatus status,
    Timestamp createdAt,
    List<OrderItemResponseDTO> items,
    PaymentMethod paymentMethod,
    String urlReceipt,
    Float totalPrice
    ) {
}

package ar.uba.fi.ingsoft1.product_example.fixtures;

import java.sql.Timestamp;
import java.util.List;

import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderItemResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;

public class OrderResponseDTOFixture {
    public static OrderResponseDTO validOrderResponseDTO(List<OrderItemResponseDTO> items) {
        return new OrderResponseDTO(
            1L,
            1L,
            OrderStatus.PENDING,
            new Timestamp(System.currentTimeMillis()),
            items,
            PaymentMethod.CASH,
            "example.com",
            100.0F
        );
    }
}

package ar.uba.fi.ingsoft1.product_example.fixtures;

import java.util.List;

import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;

public class OrderRequestFixture {

    public static OrderRequestDTO orderRequest(List<OrderItemRequestDTO> items) {
        return new OrderRequestDTO(
                PaymentMethod.CASH,
                null,
                items,
                200.0f
        );
    }
}

package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderItemResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemType;

public class OrderItemFixture {

    public static OrderItemRequestDTO productItem(Long productId, Double quantity) {
        return new OrderItemRequestDTO(productId, OrderItemType.PRODUCT, quantity);
    }

    public static OrderItemRequestDTO comboItem(Long comboId, Double quantity) {
        return new OrderItemRequestDTO(comboId, OrderItemType.COMBO, quantity);
    }
}

package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderItemResponseDTO;

public class OrderItemResponseFixture {

    public static OrderItemResponseDTO productItem(Long id, Long productId, double qty, String name) {
        return new OrderItemResponseDTO(
                id,
                productId,
                "PRODUCT",
                qty,
                name
        );
    }

    public static OrderItemResponseDTO comboItem(Long id, Long comboId, double qty, String name) {
        return new OrderItemResponseDTO(
                id,
                comboId,
                "COMBO",
                qty,
                name
        );
    }

    public static OrderItemResponseDTO invalidType(Long id, Long refId, double qty, String type) {
        return new OrderItemResponseDTO(
                id,
                refId,
                type,
                qty,
                "X"
        );
    }
}

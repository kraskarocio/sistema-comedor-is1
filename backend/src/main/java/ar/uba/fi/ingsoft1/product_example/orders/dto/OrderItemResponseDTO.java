package ar.uba.fi.ingsoft1.product_example.orders.dto;

import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;

public record OrderItemResponseDTO(
    Long id,
    Long referenceId,
    String type,
    Integer quantity
) {
    public OrderItemResponseDTO(OrderItem item) {
        this(
            item.getId(),
            item.getReferenceId(),
            item.getType(),
            item.getQuantity()
        );
    }
}
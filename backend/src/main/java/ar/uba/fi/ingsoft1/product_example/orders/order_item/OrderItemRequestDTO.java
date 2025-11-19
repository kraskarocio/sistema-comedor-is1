package ar.uba.fi.ingsoft1.product_example.orders.order_item;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;

public record OrderItemRequestDTO(
    @NotNull Long item_id,
    @NotNull OrderItemType type,
    @Min(1) Double quantity
) {}


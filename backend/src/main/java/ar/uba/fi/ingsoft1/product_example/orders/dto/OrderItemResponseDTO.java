package ar.uba.fi.ingsoft1.product_example.orders.dto;

public record OrderItemResponseDTO(
    Long id,
    Long referenceId,
    String type,
    Double quantity,
    String name
) {
}
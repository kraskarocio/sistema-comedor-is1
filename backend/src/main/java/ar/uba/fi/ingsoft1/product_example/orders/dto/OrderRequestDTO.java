package ar.uba.fi.ingsoft1.product_example.orders.dto;
import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import java.util.List;

public record OrderRequestDTO(
    PaymentMethod paymentMethod, 
    String urlReceipt, 
    List<OrderItemRequestDTO> items,
    Float totalPrice
    ) {}

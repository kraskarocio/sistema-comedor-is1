package ar.uba.fi.ingsoft1.product_example.orders.state;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;

public interface OrderState {
    void next(Order order);
    void cancel(Order order);
    OrderStatus getStatus();
}

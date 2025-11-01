package ar.uba.fi.ingsoft1.product_example.orders.state;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.user.User;
public interface OrderState {
    void next(Order order);
    void cancel(Order order, User user);
}

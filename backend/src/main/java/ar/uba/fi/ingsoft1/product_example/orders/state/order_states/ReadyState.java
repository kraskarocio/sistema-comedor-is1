package ar.uba.fi.ingsoft1.product_example.orders.state.order_states;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderState;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
public class ReadyState implements OrderState {
    @Override
    public void next(Order order) {
        order.setState(new DeliveredState());
    }

    @Override
    public void cancel(Order order) {
        throw new IllegalStateException("Cannot cancel READY order.");
    }

    @Override
    public OrderStatus getStatus() {
        return OrderStatus.READY;
    }
}

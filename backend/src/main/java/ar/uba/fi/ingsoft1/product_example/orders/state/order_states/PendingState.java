package ar.uba.fi.ingsoft1.product_example.orders.state.order_states;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderState;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import org.springframework.stereotype.Component;
@Component
public class PendingState implements OrderState {

    @Override
    public void next(Order order) {
        order.setState(new InPreparationState());
    }

    @Override
    public void cancel(Order order) {
        order.setState(new CanceledState());
    }

    @Override
    public OrderStatus getStatus() {
        return OrderStatus.PENDING;
    }
}

package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.orders.state.*;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.*;

import java.lang.reflect.Field;
import java.util.List;

import javax.swing.plaf.nimbus.State;

public class OrderFixture {

    public static OrderRequestDTO request() {
        return new OrderRequestDTO(
                PaymentMethod.CASH,
                null,
                List.of(),
                200.0f
        );
    }

    public static Order orderEntity(Long id, User user) {
        Order order = new Order(user, request());

        try {
            Field idField = Order.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(order, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }

        return order;
    }

    public static Bundle bundle(Long id, User user) {
        OrderRequestDTO dto = request();
        Order order = new Order(user, dto);
        setId(order, id);
        return new Bundle(dto, order);
    }

    private static void setId(Order order, Long id) {
        try {
            Field idField = Order.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(order, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

		public static Order orderPaid(Long id, User user) {
				Order order = orderEntity(id, user);
				setState(order, new PaidState());
				setStatus(order, OrderStatus.PAID);
				return order;
		}

		public static Order orderInPreparation(Long id, User user) {
				Order order = orderEntity(id, user);
				setState(order, new InPreparationState());
				setStatus(order, OrderStatus.IN_PREPARATION);
				return order;
		}

		public static Order orderReady(Long id, User user) {
				Order order = orderEntity(id, user);
				setState(order, new ReadyState());
				setStatus(order, OrderStatus.READY);
				return order;
		}

		public static Order orderDelivered(Long id, User user) {
				Order order = orderEntity(id, user);
				setState(order, new DeliveredState());
				setStatus(order, OrderStatus.DELIVERED);
				return order;
		}

		public static Order orderCanceled(Long id, User user) {
				Order order = orderEntity(id, user);
				setState(order, new CanceledState());
				setStatus(order, OrderStatus.CANCELED);
				return order;
		}

		private static void setStatus(Order order, OrderStatus status) {
				try {
						Field s = Order.class.getDeclaredField("status");
						s.setAccessible(true);
						s.set(order, status);
				} catch (Exception e) {
						throw new RuntimeException(e);
				}
		}

		private static void setState(Order order, OrderState state) {
				try {
						Field s = Order.class.getDeclaredField("state");
						s.setAccessible(true);
						s.set(order, state);
				} catch (Exception e) {
						throw new RuntimeException(e);
				}
		}

    public record Bundle(OrderRequestDTO dto, Order order) {}
}

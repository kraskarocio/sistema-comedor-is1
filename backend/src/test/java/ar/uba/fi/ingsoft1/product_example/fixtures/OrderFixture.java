package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.user.User;

import java.lang.reflect.Field;
import java.util.List;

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

		public static Order orderPending(Long id, User user) {
				Order order = orderEntity(id, user);
				setStatus(order, OrderStatus.PENDING);
				return order;
		}

		public static Order orderPaid(Long id, User user) {
				Order order = orderEntity(id, user);
				setStatus(order, OrderStatus.PAID);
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

    public record Bundle(OrderRequestDTO dto, Order order) {}
}

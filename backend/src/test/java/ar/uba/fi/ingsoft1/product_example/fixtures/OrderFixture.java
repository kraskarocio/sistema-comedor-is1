package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderRequestDTO;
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

    public record Bundle(OrderRequestDTO dto, Order order) {}
}

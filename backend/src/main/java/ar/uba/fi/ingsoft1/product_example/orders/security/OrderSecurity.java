package ar.uba.fi.ingsoft1.product_example.orders.security;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.service.OrderService;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import org.springframework.stereotype.Component;

@Component
public class OrderSecurity {

    private final OrderService orderService;
    private final UserRepository userRepository;

    public OrderSecurity(OrderService orderService, UserRepository userRepository) {
        this.orderService = orderService;
        this.userRepository = userRepository;
    }

    public boolean isOrderOwner(Long orderId, String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Order order = orderService.getOrderById(orderId);
        return order.getUser().getId().equals(user.getId());
    }
}

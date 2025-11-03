package ar.uba.fi.ingsoft1.product_example.orders.service;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.OrderRepository;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.common.PaginationUtils;
import ar.uba.fi.ingsoft1.product_example.common.SearchCriteriaDTO;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderNotOwnedException;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderCannotBeCancelledException;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderNotFoundException;
import ar.uba.fi.ingsoft1.product_example.common.exception.InvalidNextStateException;
import java.util.List;
import java.util.Optional;
@Service
@Transactional
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ComboRepository comboRepository;

    public Order createOrder(User user, List<OrderItemRequestDTO> itemsRequest) {
        Order order = new Order(user);
        for (OrderItemRequestDTO itemRequest : itemsRequest) {
            OrderItem orderItem = new OrderItem();
            switch (itemRequest.type()) {
                case PRODUCT:
                    productRepository.findById(itemRequest.item_id()).orElseThrow();
                    orderItem = OrderItem.fromProduct(itemRequest.item_id(), itemRequest.quantity());
                    break;
                case COMBO:
                    comboRepository.findById(itemRequest.item_id()).orElseThrow();
                    orderItem = OrderItem.fromCombo(itemRequest.item_id(), itemRequest.quantity());
                    break;
                default:
                    throw new IllegalArgumentException("Invalid item type.");
            }
            order.addItem(orderItem);
        }
        return orderRepository.save(order);
    }

    public Page<OrderResponseDTO> getOrdersPaginated(int page, int size) {
        SearchCriteriaDTO searchCriteria = new SearchCriteriaDTO(Optional.empty());
        return PaginationUtils.getPaginatedResults(
                orderRepository,
                OrderResponseDTO::new,
                page,
                size,
                "createdAt",
                "asc",
                searchCriteria
        );
    }

    public Page<OrderResponseDTO> getOrdersByUserPageable(User user, int page, int size) {
        SearchCriteriaDTO searchCriteria = new SearchCriteriaDTO(Optional.empty());
        return PaginationUtils.getPaginatedResults(
                orderRepository,
                OrderResponseDTO::new,
                page,
                size,
                "createdAt",
                "asc",
                searchCriteria
        ).map(orderDTO -> {
            if (orderDTO.userId().equals(user.getId())) 
                return orderDTO;
            else 
                throw new OrderNotOwnedException(orderDTO.id(), user.getId());
        });
    }

    public List<OrderResponseDTO> getOrdersByUser(User user) {
        return orderRepository.findByUserId(user.getId())
            .stream()
            .map(OrderResponseDTO::new)
            .toList();
    }

    public Order getUsersOrderById(User user, Long orderId) {
        Order order = orderRepository.findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() -> new OrderNotOwnedException(orderId, user.getId()));
        order.getItems().size();
        return order;
    }

    @Transactional(readOnly = true)
    public Order getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));
        order.getItems().size();
        return order;
    }

    public List<OrderResponseDTO> getAllOrders() {
        return orderRepository.findAll()
            .stream()
            .map(OrderResponseDTO::new)
            .toList();
    }

    public Order advanceOrderState(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));
        try {
            order.nextState();
        } catch (Exception e) {
            throw new InvalidNextStateException(orderId, order.getStatus().name());
        }
        return orderRepository.save(order);
    }

    public Order cancelUserOrder(User user, Long orderId) {
        Order order = orderRepository.findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() -> new OrderNotFoundException(orderId));
        try {
            order.cancel();
        } catch (Exception e) {
            throw new OrderCannotBeCancelledException(orderId, order.getStatus().name());
        }
        return orderRepository.save(order);
    }

}


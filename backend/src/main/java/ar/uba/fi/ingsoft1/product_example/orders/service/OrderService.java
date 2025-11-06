package ar.uba.fi.ingsoft1.product_example.orders.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderItemResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.OrderRepository;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderNotOwnedException;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderCannotBeCancelledException;
import ar.uba.fi.ingsoft1.product_example.common.exception.OrderNotFoundException;
import ar.uba.fi.ingsoft1.product_example.common.exception.InsufficientIngredientsException;
import ar.uba.fi.ingsoft1.product_example.common.exception.InvalidNextStateException;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.ingredient.service.IngredientStockService;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ComboRepository comboRepository;
    private final IngredientStockService ingredientStockService;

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
        if (!ingredientStockService.validateIngredientsAvailability(order)) {
            throw new InsufficientIngredientsException();
        }
        return orderRepository.save(order);
    }

    public Page<OrderResponseDTO> getOrdersPaginated(int page, int size) {
        Sort sort = Sort.by("createdAt").ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return orderRepository.findAll(pageable).map(this::toOrderResponseDTO);
    }

    public Page<OrderResponseDTO> getOrdersByUserPageable(User user, int page, int size, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("asc") 
					? Sort.by("createdAt").ascending()
					: Sort.by("createdAt").descending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return orderRepository.findByUserId(user.getId(), pageable)
            .map(this::toOrderResponseDTO);
    }

    public List<OrderResponseDTO> getOrdersByUser(User user) {
        return orderRepository.findByUserId(user.getId())
            .stream()
            .map(this::toOrderResponseDTO)
            .toList();
    }

    public Order getUsersOrderById(User user, Long orderId) {
        Order order = orderRepository.findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() -> {
                    if (orderRepository.findById(orderId).isEmpty()) 
                        throw new OrderNotFoundException(orderId);
                    throw new OrderNotOwnedException(orderId, user.getId());
                });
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
            .map(this::toOrderResponseDTO)
            .toList();
    }

    public Order advanceOrderState(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));
        try {
            order.nextState();
            if(order.getState().getStatus().equals(OrderStatus.IN_PREPARATION)) {
                ingredientStockService.discountIngredientsForOrder(order);
            }
        } catch (IllegalStateException e) {
            String currentState = order.getState().getStatus().toString();
            throw new InvalidNextStateException(orderId, currentState);
        }
        return orderRepository.save(order);
    }

    public Order cancelUserOrder(User user, Long orderId) {
        Order order = orderRepository.findByIdAndUserId(orderId, user.getId())
            .orElseThrow(() -> {
                if (orderRepository.findById(orderId).isEmpty()) 
                    throw new OrderNotFoundException(orderId);
                throw new OrderNotOwnedException(orderId, user.getId());
        });
        try {
            order.cancel();
        } catch (IllegalStateException e) {
            String currentState = order.getState().getStatus().toString();
            throw new OrderCannotBeCancelledException(orderId, currentState);
        }
        return orderRepository.save(order);
    }
    public OrderItemResponseDTO toOrderItemResponseDTO(OrderItem item) {
        String name;
        switch (item.getType()) {
            case "PRODUCT" -> name = productRepository.findById(item.getReferenceId())
                                        .map(p -> p.getName())
                                        .orElse("Product not found");
            case "COMBO" -> name = comboRepository.findById(item.getReferenceId())
                                        .map(c -> c.getName())
                                        .orElse("Combo not found");
            default -> throw new IllegalArgumentException("Invalid item type.");
        }
        return new OrderItemResponseDTO(
            item.getId(),
            item.getReferenceId(),
            item.getType(),
            item.getQuantity(),
            name
        );
    }

    public OrderResponseDTO toOrderResponseDTO(Order order) {
        List<OrderItemResponseDTO> items = order.getItems()
            .stream()
            .map(this::toOrderItemResponseDTO)
            .toList();
        return new OrderResponseDTO(
            order.getId(),
            order.getUser().getId(),
            order.getStatus(),
            order.getCreatedAt(),
            items
        );
    }
}


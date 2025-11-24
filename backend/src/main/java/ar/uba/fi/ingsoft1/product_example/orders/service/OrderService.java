package ar.uba.fi.ingsoft1.product_example.orders.service;

import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderItemResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemType;
import ar.uba.fi.ingsoft1.product_example.orders.OrderRepository;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.service.IngredientStockService;
import ar.uba.fi.ingsoft1.product_example.common.exception.*;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderRequestDTO;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ComboRepository comboRepository;
    private final IngredientStockService ingredientStockService;
    private final UserRepository userRepository;
    private User getCurrentUser(JwtUserDetails principal) {
        return userRepository.findByUsername(principal.username())
                .orElseThrow(() -> new UserNotFoundException(principal.username()));
    }

    @Transactional
    public Order createOrder(JwtUserDetails principal, OrderRequestDTO orderRequestDTO) {
        Order order = new Order(getCurrentUser(principal), orderRequestDTO);
        List<Long> productIds = orderRequestDTO.items().stream()
                .filter(dto -> OrderItemType.PRODUCT == dto.type())
                .map(OrderItemRequestDTO::item_id)
                .toList();
        List<Long> comboIds = orderRequestDTO.items().stream()
                .filter(dto -> OrderItemType.COMBO == dto.type())
                .map(OrderItemRequestDTO::item_id)
                .toList();
        Map<Long, Product> productMap = productRepository.findAllById(productIds)
                .stream()
                .collect(Collectors.toMap(Product::getId, p -> p));
        Map<Long, Combo> comboMap = comboRepository.findAllById(comboIds)
                .stream()
                .collect(Collectors.toMap(Combo::getId, c -> c));
        for (OrderItemRequestDTO dto : orderRequestDTO.items()) {
            OrderItem item;
            if (OrderItemType.PRODUCT == dto.type()) {
                Product product = productMap.get(dto.item_id());
                item = OrderItem.fromProduct(product.getId(), dto.quantity());
            } else if (OrderItemType.COMBO == dto.type()) {
                Combo combo = comboMap.get(dto.item_id());
                item = OrderItem.fromCombo(combo.getId(), dto.quantity());
            } else {
                throw new IllegalArgumentException("Invalid item type: " + dto.type());
            }
            item.setOrder(order);
            order.getItems().add(item);
        }
        var insufficientIngredients = ingredientStockService.validateIngredientsAvailability(order);
        if (!insufficientIngredients.isEmpty()) {
            throw new InsufficientIngredientsException(insufficientIngredients);
        }
        return orderRepository.save(order);
    }

    public Page<OrderResponseDTO> getOrdersPaginated(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").ascending());
        return orderRepository.findAll(pageable).map(this::toOrderResponseDTO);
    }

    public Page<OrderResponseDTO> getOrdersByUserPageable(JwtUserDetails principal, int page, int size,
            String sortDir) {
        User user = getCurrentUser(principal);
        Sort sort = sortDir.equalsIgnoreCase("asc")
                ? Sort.by("createdAt").ascending()
                : Sort.by("createdAt").descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return orderRepository.findByUserId(user.getId(), pageable)
                .map(this::toOrderResponseDTO);
    }

    public List<OrderResponseDTO> getOrdersByUser(JwtUserDetails principal) {
        User user = getCurrentUser(principal);
        return orderRepository.findByUserId(user.getId())
                .stream()
                .map(this::toOrderResponseDTO)
                .toList();
    }

    public Order getUsersOrderById(JwtUserDetails principal, Long orderId) {
        User user = getCurrentUser(principal);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new OrderNotOwnedException(orderId, user.getId());
        }

        return order;
    }

    @Transactional(readOnly = true)
    public Order getOrderById(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));
    }

    public List<OrderResponseDTO> getAllOrders() {
        return orderRepository.findAll()
                .stream()
                .map(this::toOrderResponseDTO)
                .toList();
    }

    public void advanceOrderState(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        try {
            order.nextState();
            if (order.getState().getStatus() == OrderStatus.IN_PREPARATION) {
                ingredientStockService.discountIngredientsForOrder(order);
            }
        } catch (IllegalStateException e) {
            throw new InvalidNextStateException(orderId, order.getState().getStatus().toString());
        }

        orderRepository.save(order);
    }

    public void cancelUserOrder(JwtUserDetails principal, Long orderId) {
        User user = getCurrentUser(principal);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new OrderNotOwnedException(orderId, user.getId());
        }

        try {
            order.cancel();
        } catch (IllegalStateException e) {
            throw new OrderCannotBeCancelledException(orderId, order.getState().getStatus().toString());
        }

        orderRepository.save(order);
    }

    public OrderItemResponseDTO toOrderItemResponseDTO(OrderItem item) {
        String name = switch (item.getType()) {
            case "PRODUCT" -> productRepository.findById(item.getReferenceId())
                    .map(Product::getName)
                    .orElse("Product not found");
            case "COMBO" -> comboRepository.findById(item.getReferenceId())
                    .map(Combo::getName)
                    .orElse("Combo not found");
            default -> throw new IllegalArgumentException("Invalid item type: " + item.getType());
        };
        return new OrderItemResponseDTO(
                item.getId(),
                item.getReferenceId(),
                item.getType(),
                item.getQuantity(),
                name);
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
                items,
                order.getPaymentMethod(),
                order.getUrlReceipt(),
                order.getTotalPrice()
                );
    }
}

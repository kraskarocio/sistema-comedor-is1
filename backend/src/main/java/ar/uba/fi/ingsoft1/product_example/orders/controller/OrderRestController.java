package ar.uba.fi.ingsoft1.product_example.orders.controller;

import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.service.OrderService;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.common.exception.UserNotFoundException;
import ar.uba.fi.ingsoft1.product_example.user.User;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import java.util.List;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
@Validated
public class OrderRestController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    @PostMapping
    @Operation(summary = "Create a new order")
    public ResponseEntity<OrderResponseDTO> createOrder(
            @AuthenticationPrincipal JwtUserDetails principal,
            @RequestBody List<OrderItemRequestDTO> items
    ) {
        User user = userRepository.findByUsername(principal.username())
                .orElseThrow(() -> new UserNotFoundException(principal.username()));
        Order createdOrder = orderService.createOrder(user, items);
        return ResponseEntity.ok(orderService.toOrderResponseDTO(createdOrder));
    }

    @GetMapping
    @Operation(summary = "Get all orders")
    public ResponseEntity<List<OrderResponseDTO>> getAllOrders() {
        List<OrderResponseDTO> orders = orderService.getAllOrders();
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/pageable")
    @Operation(summary = "Get paginated orders")
    public Page<OrderResponseDTO> getOrdersPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return orderService.getOrdersPaginated(page, size);
    }

    @GetMapping("/my_orders")
    @Operation(summary = "Get user orders")
    public ResponseEntity<List<OrderResponseDTO>> getUserOrders(
        @AuthenticationPrincipal JwtUserDetails principal
    ) {
        User user = userRepository.findByUsername(principal.username())
                .orElseThrow(() -> new UserNotFoundException(principal.username()));
        List<OrderResponseDTO> orders = orderService.getOrdersByUser(user);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/my_orders/pageable")
    @Operation(summary = "Get user orders paginated")
    public Page<OrderResponseDTO> getUserOrdersPageable(
            @AuthenticationPrincipal JwtUserDetails principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "asc") String sortDir
    ) {
        User user = userRepository.findByUsername(principal.username())
                .orElseThrow(() -> new UserNotFoundException(principal.username()));
        return orderService.getOrdersByUserPageable(user, page, size, sortDir);
    }

    @GetMapping("/my_orders/{id}")
    @Operation(summary = "Get user order by ID")
    @PreAuthorize("@orderSecurity.isOrderOwner(#id, principal.username())")
    public ResponseEntity<OrderResponseDTO> getUserOrderById(
            @AuthenticationPrincipal JwtUserDetails principal,
            @PathVariable Long id
    ) {
            System.out.println("Principal: " + principal.username() + ", Order ID: " + id);
    Order order = orderService.getUsersOrderById(userRepository.findByUsername(principal.username()).orElseThrow(), id);
    System.out.println("Order user: " + order.getUser().getUsername());
    return ResponseEntity.ok(orderService.toOrderResponseDTO(order));

    }

    @PatchMapping("/my_orders/{id}/cancel")
    @PreAuthorize("@orderSecurity.isOrderOwner(#id, principal.username())")
    public ResponseEntity<Void> cancelUserOrder(
            @AuthenticationPrincipal JwtUserDetails principal,
            @PathVariable Long id
    ) {
        User user = userRepository.findByUsername(principal.username())
                .orElseThrow(() -> new UserNotFoundException(principal.username()));
        orderService.cancelUserOrder(user, id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponseDTO> getOrderById(
            @AuthenticationPrincipal JwtUserDetails principal,
            @PathVariable Long id
    ) {
        Order order = orderService.getOrderById(id);
        return ResponseEntity.ok(orderService.toOrderResponseDTO(order));
    }

    @PatchMapping("/{id}/advance")
    public ResponseEntity<Void> advanceOrderState(
            @AuthenticationPrincipal JwtUserDetails principal,
            @PathVariable Long id
    ) {
        orderService.advanceOrderState(id);
        return ResponseEntity.noContent().build();
    }

}

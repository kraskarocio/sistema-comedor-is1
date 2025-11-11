package ar.uba.fi.ingsoft1.product_example.orders.controller;

import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.service.OrderService;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.common.exception.UserNotFoundException;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
@Validated
public class OrderRestController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    private User getCurrentUser(JwtUserDetails principal) {
        return userRepository.findByUsername(principal.username())
                .orElseThrow(() -> new UserNotFoundException(principal.username()));
    }

    @PostMapping
    @Operation(summary = "Create a new order")
    public ResponseEntity<OrderResponseDTO> createOrder(
            @AuthenticationPrincipal JwtUserDetails principal,
            @RequestBody List<OrderItemRequestDTO> items
    ) {
        User user = getCurrentUser(principal);
        Order createdOrder = orderService.createOrder(user, items);

        OrderResponseDTO response = orderService.toOrderResponseDTO(createdOrder);
        return ResponseEntity.status(201).body(response);
    }

    @GetMapping
    @Operation(summary = "Get all orders (admin only)")
    public ResponseEntity<List<OrderResponseDTO>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @GetMapping("/pageable")
    @Operation(summary = "Get paginated orders (admin only)")
    public ResponseEntity<Page<OrderResponseDTO>> getOrdersPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(orderService.getOrdersPaginated(page, size));
    }

    @GetMapping("/my_orders")
    @Operation(summary = "Get current user's orders")
    public ResponseEntity<List<OrderResponseDTO>> getUserOrders(@AuthenticationPrincipal JwtUserDetails principal) {
        User user = getCurrentUser(principal);
        return ResponseEntity.ok(orderService.getOrdersByUser(user));
    }

    @GetMapping("/my_orders/pageable")
    @Operation(summary = "Get current user's orders paginated")
    public ResponseEntity<Page<OrderResponseDTO>> getUserOrdersPageable(
            @AuthenticationPrincipal JwtUserDetails principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "asc") String sortDir
    ) {
        User user = getCurrentUser(principal);
        return ResponseEntity.ok(orderService.getOrdersByUserPageable(user, page, size, sortDir));
    }

    @GetMapping("/my_orders/{id}")
    @PreAuthorize("@orderSecurity.isOrderOwner(#id, principal.username())")
    @Operation(summary = "Get user's order by ID")
    public ResponseEntity<OrderResponseDTO> getUserOrderById(
            @AuthenticationPrincipal JwtUserDetails principal,
            @PathVariable Long id
    ) {
        User user = getCurrentUser(principal);
        Order order = orderService.getUsersOrderById(user, id);
        return ResponseEntity.ok(orderService.toOrderResponseDTO(order));
    }

    @PatchMapping("/my_orders/{id}/cancel")
    @PreAuthorize("@orderSecurity.isOrderOwner(#id, principal.username())")
    @Operation(summary = "Cancel user's order")
    public ResponseEntity<Void> cancelUserOrder(
            @AuthenticationPrincipal JwtUserDetails principal,
            @PathVariable Long id
    ) {
        User user = getCurrentUser(principal);
        orderService.cancelUserOrder(user, id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get order by ID (admin only)")
    public ResponseEntity<OrderResponseDTO> getOrderById(@PathVariable Long id) {
        Order order = orderService.getOrderById(id);
        return ResponseEntity.ok(orderService.toOrderResponseDTO(order));
    }

    @PatchMapping("/{id}/advance")
    @Operation(summary = "Advance order state (admin only)")
    public ResponseEntity<Void> advanceOrderState(@PathVariable Long id) {
        orderService.advanceOrderState(id);
        return ResponseEntity.noContent().build();
    }
}

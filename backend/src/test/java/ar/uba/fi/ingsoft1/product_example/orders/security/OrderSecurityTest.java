package ar.uba.fi.ingsoft1.product_example.orders.security;

import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.service.OrderService;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderSecurityTest {

    @Mock
    private OrderService orderService;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private OrderSecurity orderSecurity;

    private User user;
    private User otherUser;
    private Order order;

    @BeforeEach
    void setup() {
        user = new User();
        user.setId(1L);
        user.setUsername("juan");

        otherUser = new User();
        otherUser.setId(2L);
        otherUser.setUsername("maria");

        order = new Order();
        setOrderId(order, 1L);
        order.setUser(user);
    }

    private void setOrderId(Order order, Long id) {
        try {
            Field idField = Order.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(order, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    @Test
    void isOrderOwner_UserIsOwner() {
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));
        when(orderService.getOrderById(1L)).thenReturn(order);

        boolean result = orderSecurity.isOrderOwner(1L, "juan");

        assertTrue(result);
        verify(userRepository).findByUsername("juan");
        verify(orderService).getOrderById(1L);
    }

    @Test
    void isOrderOwner_UserIsNotOwner() {
        when(userRepository.findByUsername("maria")).thenReturn(Optional.of(otherUser));
        when(orderService.getOrderById(1L)).thenReturn(order);

        boolean result = orderSecurity.isOrderOwner(1L, "maria");

        assertFalse(result);
        verify(userRepository).findByUsername("maria");
        verify(orderService).getOrderById(1L);
    }

    @Test
    void isOrderOwner_DifferentOrders() {
        Order order2 = new Order();
        setOrderId(order2, 2L);
        order2.setUser(otherUser);

        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));
        when(orderService.getOrderById(2L)).thenReturn(order2);

        boolean result = orderSecurity.isOrderOwner(2L, "juan");

        assertFalse(result);
        verify(userRepository).findByUsername("juan");
        verify(orderService).getOrderById(2L);
    }

    @Test
    void isOrderOwner_MultipleChecks() {
        when(userRepository.findByUsername("juan")).thenReturn(Optional.of(user));
        when(orderService.getOrderById(1L)).thenReturn(order);

        boolean result1 = orderSecurity.isOrderOwner(1L, "juan");
        boolean result2 = orderSecurity.isOrderOwner(1L, "juan");

        assertTrue(result1);
        assertTrue(result2);
        verify(userRepository, times(2)).findByUsername("juan");
        verify(orderService, times(2)).getOrderById(1L);
    }
}

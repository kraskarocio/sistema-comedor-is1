package ar.uba.fi.ingsoft1.product_example.orders.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Transient;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.sql.Timestamp;
import jakarta.persistence.CascadeType;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderState;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.PendingState;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.InPreparationState;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.ReadyState;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.DeliveredState;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.CanceledState;
import java.util.List;
import java.util.ArrayList;
import jakarta.persistence.PostLoad;

@Entity(name = "orders")
@NoArgsConstructor
@AllArgsConstructor
@Data
public class Order {

    @Id
    @GeneratedValue
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Enumerated(EnumType.STRING)
    private OrderStatus status;

    @Column(nullable = false)
    private Timestamp createdAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items;

    @Transient
    private OrderState state;

    public Order(User user) {
        this.user = user;
        this.status = OrderStatus.PENDING;
        this.createdAt = new Timestamp(System.currentTimeMillis());
        this.state = new PendingState();
        this.items = new ArrayList<>();
    }

    @PostLoad
    private void initState() {
        switch (this.status) {
            case PENDING -> this.state = new PendingState();
            case IN_PREPARATION -> this.state = new InPreparationState();
            case READY -> this.state = new ReadyState();
            case DELIVERED -> this.state = new DeliveredState();
            case CANCELED -> this.state = new CanceledState();
            default -> throw new IllegalStateException("Unknown order status: " + this.status);
        }
    }

    public Timestamp getCreatedAt() { return createdAt; }
    public List<OrderItem> getItems() { return items; }
    public Long getId() { return id; }
    public User getUser() { return user; }
    public OrderStatus getStatus() { return status; }
    public OrderState getState() { return state; }
    public void setUser(User user) { this.user = user; }

    public void addItem(OrderItem item) {
        this.items.add(item);
        item.setOrder(this);
    }

    public void setState(OrderState state) {
        this.state = state;
        this.status = state.getStatus();
    }

    public void nextState() { this.state.next(this); }
    public void cancel() { this.state.cancel(this); }
}

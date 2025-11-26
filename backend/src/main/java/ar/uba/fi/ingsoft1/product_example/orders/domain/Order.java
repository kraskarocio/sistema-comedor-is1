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
import jakarta.persistence.PostLoad;
import jakarta.persistence.Transient;
import lombok.NoArgsConstructor;
import java.sql.Timestamp;
import jakarta.persistence.CascadeType;
import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderState;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.PaidState;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.ReadyState;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.CanceledState;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.CreatedState;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.DeliveredState;
import ar.uba.fi.ingsoft1.product_example.orders.state.order_states.InPreparationState;

import java.util.List;
import java.util.ArrayList;

@Entity(name = "orders")
@NoArgsConstructor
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

    @Column(nullable = true)
    private String urlReceipt;

    @Column(nullable = false)
    private Float totalPrice;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items;

    @Transient
    private OrderState state;

    public Order(User user, OrderRequestDTO orderRequestDTO) {
        this.user = user;
        this.status = OrderStatus.CREATED;
        this.createdAt = new Timestamp(System.currentTimeMillis());
        this.state = new CreatedState();
        this.paymentMethod = orderRequestDTO.paymentMethod();
        this.urlReceipt = orderRequestDTO.urlReceipt();
        this.totalPrice = orderRequestDTO.totalPrice();
        this.items = new ArrayList<>();
    }

    public Timestamp getCreatedAt() {
        return createdAt;
    }

    public List<OrderItem> getItems() {
        return items;
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public String getUrlReceipt() {
        return urlReceipt;
    }

    public Float getTotalPrice() {
        return totalPrice;
    }

    public OrderState getState() {
        return state;
    }


    public void setUser(User user) {
        this.user = user;
    }

    public void addItem(OrderItem item) {
        this.items.add(item);
        item.setOrder(this);
    }

    public void setState(OrderState state) {
        this.state = state;
        this.status = state.getStatus();
    }

    public void nextState() {
        this.state.next(this);
    }

    public void cancel() {
        this.state.cancel(this);
    }

    @PostLoad
    private void initState() {
        if (this.status == null) {
            this.state = new CreatedState();
            return;
        }
        switch (this.status) {
            case CREATED -> this.state = new CreatedState();
            case PAID -> this.state = new PaidState();
            case IN_PREPARATION -> this.state = new InPreparationState();
            case READY -> this.state = new ReadyState();
            case DELIVERED -> this.state = new DeliveredState();
            case CANCELED -> this.state = new CanceledState();
            default -> throw new IllegalStateException("Unsupported order status: " + this.status);
        }
    }
}

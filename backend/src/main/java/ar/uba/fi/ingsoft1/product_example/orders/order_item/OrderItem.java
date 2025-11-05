package ar.uba.fi.ingsoft1.product_example.orders.order_item;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;

@Entity
@Table(name = "order_item")
public class OrderItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "order_id")
    private Order order;

    @Column(name = "reference_id", nullable = false)
    private Long referenceId;

    @Column(name = "type", nullable = false)
    private String type;

    @Column(name = "quantity", nullable = false)
    @Min(value = 1, message = "Quantity must be 1 or more.")
    private Double quantity;

    public static OrderItem fromProduct(Long productId, Double quantity) {
        OrderItem item = new OrderItem();
        item.referenceId = productId;
        item.type = "PRODUCT";
        item.quantity = quantity;
        return item;
    }

    public static OrderItem fromCombo(Long comboId, Double quantity) {
        OrderItem item = new OrderItem();
        item.referenceId = comboId;
        item.type = "COMBO";
        item.quantity = quantity;
        return item;
    }

    public void setOrder(Order order) {
        this.order = order;
    }

    public Long getId() {
        return id;
    }

    public Long getReferenceId() {
        return referenceId;
    }

    public String getType() {
        return type;
    }

    public Double getQuantity() {
        return quantity;
    }
}

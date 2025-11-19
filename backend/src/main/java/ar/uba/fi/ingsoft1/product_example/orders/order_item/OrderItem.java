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

    @Column(name = "product_id")
    private Long productId;

    @Column(name = "combo_id")
    private Long comboId;

    @Column(name = "quantity", nullable = false)
    @Min(value = 1, message = "Quantity must be 1 or more.")
    private Double quantity;

    public static OrderItem fromProduct(Long productId, Double quantity) {
        OrderItem item = new OrderItem();
        item.productId = productId;
        item.comboId = null;
        item.quantity = quantity;
        return item;
    }

    public static OrderItem fromCombo(Long comboId, Double quantity) {
        OrderItem item = new OrderItem();
        item.comboId = comboId;
        item.productId = null;
        item.quantity = quantity;
        return item;
    }

    public void setOrder(Order order) {
        this.order = order;
    }

    public Long getId() {
        return id;
    }

    public Long getProductId() {
        return productId;
    }

    public Long getComboId() {
        return comboId;
    }

    public Double getQuantity() {
        return quantity;
    }

    public String getType() {
        if (productId != null) return "PRODUCT";
        if (comboId != null) return "COMBO";
        return null;
    }

    public Long getReferenceId() {
        return productId != null ? productId : comboId;
    }
}

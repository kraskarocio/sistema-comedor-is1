package ar.uba.fi.ingsoft1.product_example.comboproduct.domain;

import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "combo_product")
public class ComboProduct{
    
    @EmbeddedId
    private ComboProductId id;
    
    @ManyToOne
    @MapsId("comboId")
    @JoinColumn(name = "combo_id")
    private Combo combo;
    
    @ManyToOne
    @MapsId("productId")
    @JoinColumn(name = "product_id")
    private Product product;
    
    @Column(nullable = false)
    private Double quantity;
    
    public ComboProduct(Combo combo, Product product, Double quantity) {
        this.combo = combo;
        this.product = product;
        this.quantity = quantity;
        this.id = new ComboProductId(combo.getId(), product.getId());
    }
}

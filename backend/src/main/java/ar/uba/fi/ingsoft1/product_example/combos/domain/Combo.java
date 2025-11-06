package ar.uba.fi.ingsoft1.product_example.combos.domain;

import java.util.HashSet;
import java.util.Set;

import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;
import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.common.IngredientConsumer;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.JoinTable;
import jakarta.persistence.JoinColumn;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;
import java.util.Map;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(exclude = "comboProducts")
@ToString(exclude = "comboProducts")
public class Combo implements IngredientConsumer {

        @Id
        @GeneratedValue
        private Long id;

        @NotBlank(message = "Name cannot be empty.") 
        @Column(unique = true, nullable = false)
        private String name;

        private String description;

                @Column(columnDefinition = "TEXT")
        private String urlImage;

        @NotNull(message = "Price cannot be null")
        @DecimalMin(value = "0.0", inclusive = false, message = "Price must be more than 0.")
        @Column(nullable = false)
        private Double price;

        @OneToMany(mappedBy = "combo", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
        private Set<ComboProduct> comboProducts = new HashSet<>();

        @ManyToMany(fetch = FetchType.LAZY)
        @JoinTable(
            name = "combo_category",
            joinColumns = @JoinColumn(name = "combo_id"),
            inverseJoinColumns = @JoinColumn(name = "category_id")
        )
        private Set<Category> categories = new HashSet<>();
        
        public Combo(String name, String description, String urlImage, Double price) {
                this.name = name;
                this.description = description;
                this.urlImage = urlImage;
                this.price = price;
        }

        @Override
        public void accumulateIngredients(Map<Long, Double> totals, Double quantity) {
                for (ComboProduct comboProduct : comboProducts) {
                        Product product = comboProduct.getProduct();
                        Double productQuantity = comboProduct.getQuantity() * quantity;
                        product.accumulateIngredients(totals, productQuantity);
                }
        }
}
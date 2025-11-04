package ar.uba.fi.ingsoft1.product_example.products.domain;

import java.util.HashSet;
import java.util.Set;

import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;
import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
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
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(exclude = {"productIngredients", "comboProducts", "categories"})
@ToString(exclude = {"productIngredients", "comboProducts", "categories"})
public class Product {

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

        @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
        private Set<ProductIngredient> productIngredients = new HashSet<>();

        @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
        private Set<ComboProduct> comboProducts = new HashSet<>();

        @ManyToMany(fetch = FetchType.LAZY)
        @JoinTable(
            name = "product_category",
            joinColumns = @JoinColumn(name = "product_id"),
            inverseJoinColumns = @JoinColumn(name = "category_id")
        )
        private Set<Category> categories = new HashSet<>();
        
        public Product(String name, String description, String urlImage, Double price) {
                this.name = name;
                this.description = description;
                this.urlImage = urlImage;
                this.price = price;
        }
        public List<Ingredient> getIngredients() {
                return productIngredients.stream()
                        .map(ProductIngredient::getIngredient)
                        .toList();
        }
        public Double getIngredientUsage(Long ingredientId) {
                return productIngredients.stream()
                        .filter(pi -> pi.getIngredient().getId().equals(ingredientId))
                        .map(ProductIngredient::getQuantity)
                        .findFirst()
                        .orElse(0.0);
        }
}
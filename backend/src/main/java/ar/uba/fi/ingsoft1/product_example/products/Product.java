package ar.uba.fi.ingsoft1.product_example.products;

import java.util.HashSet;
import java.util.Set;

import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(exclude = "ingredients") // Excluir la colección
@ToString(exclude = "ingredients") // También excluir del toString
public class Product {

        @Id
        @GeneratedValue
        private Long id;

        @NotBlank(message = "Name cannot be empty.") 
        @Column(unique = true, nullable = false)
        private String name;

        private String description;

        private String urlImage;

        @NotNull(message = "Price cannot be null")
        @DecimalMin(value = "0.0", inclusive = false, message = "Price must be more than 0.")
        @Column(nullable = false)
        private Double price;

        private Integer stock;
        @ManyToMany(fetch = FetchType.LAZY)
        @JoinTable(
                name = "product_ingredients",
                joinColumns = @JoinColumn(name = "product_id"),
                inverseJoinColumns = @JoinColumn(name = "ingredient_id")
        )
        private Set<Ingredient> ingredients = new HashSet<>();
        public Product(String name, String description, String urlImage, Double price, Integer stock, Set<Ingredient> ingredients) {
                this.name = name;
                this.description = description;
                this.urlImage = urlImage;
                this.price = price;
                this.stock = stock;
                this.ingredients = ingredients;
        }
}

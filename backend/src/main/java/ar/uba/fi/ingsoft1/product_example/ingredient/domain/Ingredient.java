package ar.uba.fi.ingsoft1.product_example.ingredient.domain;

import java.util.HashSet;
import java.util.Set;

import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(exclude = "productIngredients")
@ToString(exclude = "productIngredients")
public class Ingredient {
    @Id
    @GeneratedValue
    private Long id;

    private String name;
    @Min(value = 0, message = "Stock must be positive or 0.")
    private int stock;

    @OneToMany(mappedBy = "ingredient",  fetch = FetchType.LAZY)
    private Set<ProductIngredient> productIngredients = new HashSet<>();

    public Ingredient(String name, int stock) {
        this.name = name;
        this.stock = stock;
    }
    public boolean hasProducts() {
        return !productIngredients.isEmpty();
    }
}

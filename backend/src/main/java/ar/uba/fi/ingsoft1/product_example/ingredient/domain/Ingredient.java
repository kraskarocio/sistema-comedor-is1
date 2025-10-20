package ar.uba.fi.ingsoft1.product_example.ingredient.domain;

import java.util.HashSet;
import java.util.Set;

import ar.uba.fi.ingsoft1.product_example.products.Product;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToMany;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Ingredient {
    @Id
    @GeneratedValue
    private Long id;

    private String name;

    private int stock;

    @ManyToMany(mappedBy = "ingredients", fetch = FetchType.LAZY)
    private Set<Product> products = new HashSet<>();

    public Ingredient(String name, int stock) {
        this.name = name;
        this.stock = stock;
    }
}

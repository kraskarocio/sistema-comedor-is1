package ar.uba.fi.ingsoft1.product_example.ingredient.domain;

import ar.uba.fi.ingsoft1.product_example.brands.Brand;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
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

    public Ingredient(String name, int stock) {
        this.name = name;
        this.stock = stock;
    }
}

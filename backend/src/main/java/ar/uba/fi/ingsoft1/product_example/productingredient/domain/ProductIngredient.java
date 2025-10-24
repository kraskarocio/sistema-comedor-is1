package ar.uba.fi.ingsoft1.product_example.productingredient.domain;

import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "product_ingredients")
public class ProductIngredient {
    
    @EmbeddedId
    private ProductIngredientId id;
    
    @ManyToOne
    @MapsId("productId")
    @JoinColumn(name = "product_id")
    private Product product;
    
    @ManyToOne
    @MapsId("ingredientId")
    @JoinColumn(name = "ingredient_id")
    private Ingredient ingredient;
    
    @Column(nullable = false)
    private Double quantity;
    
    public ProductIngredient(Product product, Ingredient ingredient, Double quantity) {
        this.product = product;
        this.ingredient = ingredient;
        this.quantity = quantity;
        this.id = new ProductIngredientId(product.getId(), ingredient.getId());
    }
}
package ar.uba.fi.ingsoft1.product_example.productingredient.repository;

import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;
import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredientId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductIngredientRepository extends JpaRepository<ProductIngredient, ProductIngredientId> {
    List<ProductIngredient> findByProductId(Long productId);
    List<ProductIngredient> findByIngredientId(Long ingredientId);
}
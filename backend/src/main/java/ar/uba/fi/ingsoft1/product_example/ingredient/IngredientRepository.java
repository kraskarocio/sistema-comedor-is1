package ar.uba.fi.ingsoft1.product_example.ingredient;

import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IngredientRepository extends JpaRepository<Ingredient, Long> {
    List<Ingredient> findByNameContaining(String namePart);
}

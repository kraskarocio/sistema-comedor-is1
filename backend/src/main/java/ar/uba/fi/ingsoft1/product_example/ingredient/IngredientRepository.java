package ar.uba.fi.ingsoft1.product_example.ingredient;

import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;

public interface IngredientRepository extends JpaRepository<Ingredient, Long>, JpaSpecificationExecutor<Ingredient> {
    List<Ingredient> findByNameContaining(String namePart);
}

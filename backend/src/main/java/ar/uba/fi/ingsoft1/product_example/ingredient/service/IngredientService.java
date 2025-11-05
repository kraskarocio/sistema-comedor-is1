package ar.uba.fi.ingsoft1.product_example.ingredient.service;

import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientSearchDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;
import ar.uba.fi.ingsoft1.product_example.common.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import java.util.HashMap;
import java.util.List;
import java.util.Optional;
import java.util.Map;

@Service
@Transactional
@RequiredArgsConstructor
public class IngredientService {
    final private IngredientRepository ingredientRepository;
    final private ProductRepository productRepository;
    final private ComboRepository comboRepository;

    public List<IngredientDTO> getIngredients(IngredientSearchDTO filter) {
        return ingredientRepository
                .findByNameContaining(filter.name().orElse(""))
                .stream()
                .map(IngredientDTO::new)
                .toList();
    }

    public Page<IngredientDTO> getIngredientsPaginated(int page, int size, String sortBy, String sortDir, Optional<String> name) {
        SearchCriteriaDTO searchCriteria = new SearchCriteriaDTO(name);
        return PaginationUtils.getPaginatedResults(
                ingredientRepository,
                IngredientDTO::new,
                page,
                size,
                sortBy,
                sortDir,
                searchCriteria
        );
    }

    public Optional<IngredientDTO> getIngredientById(long id) {
        return ingredientRepository.findById(id).map(IngredientDTO::new);
    }

    public IngredientDTO createIngredient(IngredientCreateDTO data) {
        var product = data.asIngredient();
        return new IngredientDTO(ingredientRepository.save(product));
    }

    public Optional<IngredientDTO> updateIngredient(Long id, IngredientUpdateDTO update) {
        return ingredientRepository.findById(id)
                .map(update::applyTo)
                .map(ingredientRepository::save)
                .map(IngredientDTO::new);
    }

    public void deleteIngredient(Long id) {
        ingredientRepository.deleteById(id);
    }

    public void discountIngredientsForOrder(Order order) {
        Map<Long, Double> ingredientTotals = new HashMap<>();

        for (OrderItem item : order.getItems()) {
            getIngredientConsumer(item).ifPresent(consumer -> 
                consumer.accumulateIngredients(ingredientTotals, item.getQuantity())
            );
        }

        for (Map.Entry<Long, Double> entry : ingredientTotals.entrySet()) {
            Ingredient ingredient = ingredientRepository.findById(entry.getKey())
                    .orElseThrow(() -> new RuntimeException("Ingredient not found."));
            ingredient.setStock(ingredient.getStock() - entry.getValue().intValue());
            ingredientRepository.save(ingredient);
        }
    }

    private Optional<IngredientConsumer> getIngredientConsumer(OrderItem item) {
        if (item.getType().equalsIgnoreCase("PRODUCT")) {
            return productRepository.findById(item.getReferenceId()).map(p -> (IngredientConsumer) p);
        } else if (item.getType().equalsIgnoreCase("COMBO")) {
            return comboRepository.findById(item.getReferenceId()).map(c -> (IngredientConsumer) c);
        }
        return Optional.empty();
    }
    public boolean validateIngredientsAvailability(Order order) {
        Map<Long, Double> ingredientTotals = new HashMap<>();

        for (OrderItem item : order.getItems()) {
            getIngredientConsumer(item).ifPresent(consumer ->
                consumer.accumulateIngredients(ingredientTotals, item.getQuantity())
            );
        }

        for (Map.Entry<Long, Double> entry : ingredientTotals.entrySet()) {
            Ingredient ingredient = ingredientRepository.findById(entry.getKey())
                    .orElseThrow(() -> new RuntimeException("Ingredient not found."));
            if (ingredient.getStock() < entry.getValue().intValue()) {
                return false;
            }
        }
        return true;
    }
}



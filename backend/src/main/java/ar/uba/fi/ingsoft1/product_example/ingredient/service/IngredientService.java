package ar.uba.fi.ingsoft1.product_example.ingredient.service;

import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientSearchDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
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
        SearchCriteriaDTO searchCriteria = new SearchCriteriaDTO(name, Optional.empty());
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

    public Optional<IngredientDTO> deleteIngredient(Long id) {
        return ingredientRepository.findById(id)
                .map(ingredient -> {
                    ingredientRepository.delete(ingredient);
                    return new IngredientDTO(ingredient);
                });
    }

    public void discountIngredientsForOrder(Order order) {
        Map<Long, Double> ingredientTotals = new HashMap<>();

        for (OrderItem item : order.getItems()) {
            if (item.getType().equalsIgnoreCase("PRODUCT")) {
                productRepository.findById(item.getReferenceId()).ifPresent(product -> {
                    accumulateIngredients(ingredientTotals, product, item.getQuantity());
                });
            } else if (item.getType().equalsIgnoreCase("COMBO")) {
                comboRepository.findById(item.getReferenceId()).ifPresent(combo -> {
                    combo.getProducts().forEach(pc -> {
                        accumulateIngredients(ingredientTotals, pc, item.getQuantity());
                    });
                });
            }
        }

        for (Map.Entry<Long, Double> entry : ingredientTotals.entrySet()) {
            Ingredient ingredient = ingredientRepository.findById(entry.getKey())
                    .orElseThrow(() -> new RuntimeException("Ingredient not found."));

            ingredient.setStock(ingredient.getStock() - entry.getValue().intValue());
            ingredientRepository.save(ingredient);
        }
    }

    private void accumulateIngredients(Map<Long, Double> totals, Product product, int productQuantity) {
        product.getIngredients().forEach(ingredientUsage -> {
            Long ingredientId = ingredientUsage.getId();
            Double total = productQuantity * product.getIngredientUsage(ingredientId);
            totals.merge(ingredientId, total, Double::sum);
        });
    }
}



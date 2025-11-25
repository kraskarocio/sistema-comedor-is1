package ar.uba.fi.ingsoft1.product_example.ingredient.service;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.common.IngredientConsumer;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.HashMap;
import java.util.Optional;
import java.util.Map;
import java.util.List;
import java.util.ArrayList;

@Service
@Transactional
@RequiredArgsConstructor
public class IngredientStockService {

    private final IngredientRepository ingredientRepository;
    private final ProductRepository productRepository;
    private final ComboRepository comboRepository;

    private Map<Long, Double> calculateIngredientTotals(Order order) {
        Map<Long, Double> ingredientTotals = new HashMap<>();

        for (OrderItem item : order.getItems()) {
            Optional<IngredientConsumer> consumer = switch (item.getType().toUpperCase()) {
                case "PRODUCT" -> productRepository.findById(item.getReferenceId()).map(p -> (IngredientConsumer) p);
                case "COMBO" -> comboRepository.findById(item.getReferenceId()).map(c -> (IngredientConsumer) c);
                default -> Optional.empty();
            };
            consumer.ifPresent(c -> c.accumulateIngredients(ingredientTotals, item.getQuantity()));
        }

        return ingredientTotals;
    }

    public void discountIngredientsForOrder(Order order) {
        Map<Long, Double> totals = calculateIngredientTotals(order);
        for (var entry : totals.entrySet()) {
            Ingredient ingredient = ingredientRepository.findById(entry.getKey())
                    .orElseThrow();
            ingredient.setStock(ingredient.getStock() - entry.getValue().intValue());
            ingredientRepository.save(ingredient);
        }
    }

    public List<Ingredient> validateIngredientsAvailability(Order order) {
        Map<Long, Double> totals = calculateIngredientTotals(order);
        List<Ingredient> insufficientIngredients = new ArrayList<>();
        for (var entry : totals.entrySet()) {
            Ingredient ingredient = ingredientRepository.findById(entry.getKey())
                    .orElseThrow();
            if (ingredient.getStock() < entry.getValue()) {
                insufficientIngredients.add(ingredient);
            }
        }
        return insufficientIngredients;
    }
}

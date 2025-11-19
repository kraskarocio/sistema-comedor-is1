package ar.uba.fi.ingsoft1.product_example.common;
import java.util.Map;

public interface IngredientConsumer {
    void accumulateIngredients(Map<Long, Double> totals, Double quantity);
}

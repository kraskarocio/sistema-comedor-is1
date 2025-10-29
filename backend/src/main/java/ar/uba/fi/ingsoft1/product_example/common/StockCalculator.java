package ar.uba.fi.ingsoft1.product_example.common;

import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;

public class StockCalculator {

    public static int calculateProductStock(Product product) {
        if (product.getProductIngredients().isEmpty()) {
					return 0;
				}

        return product.getProductIngredients().stream()
            .mapToInt(pi -> {
                var ingredientStock = pi.getIngredient().getStock();
                var needed = pi.getQuantity();
                if (needed == 0) return Integer.MAX_VALUE;
                return (int) Math.floor(ingredientStock / needed);
            })
            .min()
            .orElse(0);
    }

    public static int calculateComboStock(Combo combo) {
        if (combo.getComboProducts().isEmpty()) {
					return 0;
				}

        return combo.getComboProducts().stream()
            .mapToInt(cp -> {
                var productStock = calculateProductStock(cp.getProduct());
                var needed = cp.getQuantity();
                if (needed == 0) return Integer.MAX_VALUE;
                return (int) Math.floor(productStock / needed);
            })
            .min()
            .orElse(0);
    }
}

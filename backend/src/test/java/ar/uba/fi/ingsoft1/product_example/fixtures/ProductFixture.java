package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import java.lang.reflect.Field;

public class ProductFixture {

    public static Product productEntity(Long id, String name) {
        Product p = new Product(
						name,
						"Some Desc",
						"image-example.com",
						100.0
						);

        try {
            Field idField = Product.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(p, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }

        return p;
    }
}

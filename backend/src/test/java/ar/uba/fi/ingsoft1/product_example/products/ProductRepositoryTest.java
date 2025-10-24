package ar.uba.fi.ingsoft1.product_example.products;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import ar.uba.fi.ingsoft1.product_example.products.domain.Product;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class ProductRepositoryTest {

    @Autowired
    private ProductRepository productRepository;

    @Test
    void findByNameContaining() {

        var product1 = new Product("Product 1", "Description 1", "url", 100.0, 10, Set.of());

        productRepository.save(product1);
        productRepository.save(new Product("Product 2", "Description 2", "url", 200.0, 20, Set.of()));
        var result = productRepository.findByNameContaining("t 1");

        assertEquals(List.of(product1), result);
    }
}
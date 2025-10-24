package ar.uba.fi.ingsoft1.product_example.products;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import ar.uba.fi.ingsoft1.product_example.products.domain.Product;

 
import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class ProductRepositoryTest {

    @Autowired
    private ProductRepository productRepository;

    @Test
    void findByNameContaining() {

        var product1 = new Product("Product 1", "Description 1", "url", 100.0);

        productRepository.save(product1);
        productRepository.save(new Product("Product 2", "Description 2", "url", 200.0));
        var result = productRepository.findByNameContaining("t 1");

        assertEquals(1, result.size());
        assertEquals("Product 1", result.get(0).getName());
    }
}
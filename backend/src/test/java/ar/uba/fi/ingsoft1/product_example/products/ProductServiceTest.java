package ar.uba.fi.ingsoft1.product_example.products;

import ar.uba.fi.ingsoft1.product_example.brands.Brand;
import ar.uba.fi.ingsoft1.product_example.brands.BrandRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ProductServiceTest {

    private ProductRepository productRepository;
    private BrandRepository brandRepository;

    private ProductService productService;

    private static final long ID = 1;
    private static final String NAME = "Product Name";
    private static final String DESCRIPTION = "Product Description";
    private static final String URL = "http://example.com/product";
    private static final Double PRICE = 100.0;
    private static final Integer STOCK = 10;

    @BeforeEach
    void setup() {
        productRepository = mock();
        when(productRepository.save(new Product(null, NAME, DESCRIPTION, URL, PRICE, STOCK)))
                .thenReturn(new Product(ID, NAME, DESCRIPTION, URL, PRICE, STOCK));

        productService = new ProductService(productRepository);
    }

    @Test
    void createWritesToDatabase() {
        var newProduct = new ProductCreateDTO(NAME, DESCRIPTION, URL, PRICE, STOCK);
        productService.createProduct(newProduct);
        verify(productRepository).save(new Product(NAME, DESCRIPTION, URL, PRICE, STOCK));
    }

    @Test
    void createReturnsCreatedProduct() {
        var newProduct = new ProductCreateDTO(NAME, DESCRIPTION, URL, PRICE, STOCK);
        var response = productService.createProduct(newProduct);
        assertEquals(response, new ProductDTO(ID, NAME, DESCRIPTION, URL, PRICE, STOCK));
    }
}
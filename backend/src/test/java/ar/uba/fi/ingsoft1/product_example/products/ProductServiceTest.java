package ar.uba.fi.ingsoft1.product_example.products;

import ar.uba.fi.ingsoft1.product_example.brands.Brand;
import ar.uba.fi.ingsoft1.product_example.brands.BrandRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductDTO;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.products.service.ProductService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ProductServiceTest {

    private ProductRepository productRepository;
    private IngredientRepository ingredientRepository;

    private ProductService productService;

    private static final long ID = 1;
    private static final String NAME = "Product Name";
    private static final String DESCRIPTION = "Product Description";
    private static final String URL = "http://example.com/product";
    private static final Double PRICE = 100.0;
    private static final Integer STOCK = 10;
    private static final Set<Ingredient> INGREDIENTS = 
    Set.of(new Ingredient("Ingredient 1", 100), 
    new Ingredient("Ingredient 2", 200));

    @BeforeEach
    void setup() {
        productRepository = mock(ProductRepository.class);
        ingredientRepository = mock(IngredientRepository.class);
        when(productRepository.save(new Product(null, NAME, DESCRIPTION, URL, PRICE, STOCK, INGREDIENTS)))
                .thenReturn(new Product(ID, NAME, DESCRIPTION, URL, PRICE, STOCK, INGREDIENTS));

        productService = new ProductService(productRepository, ingredientRepository);
    }

    @Test
    void createWritesToDatabase() {
        var IDS = INGREDIENTS.stream().map(Ingredient::getId).collect(java.util.stream.Collectors.toSet());
        when(ingredientRepository.findAllById(IDS)).thenReturn(List.copyOf(INGREDIENTS));
        var newProduct = new ProductCreateDTO(NAME, DESCRIPTION, URL, PRICE, STOCK, IDS);
        productService.createProduct(newProduct);
        verify(productRepository).save(new Product(NAME, DESCRIPTION, URL, PRICE, STOCK, INGREDIENTS));
    }

    @Test
    void createReturnsCreatedProduct() {
        var IDS = INGREDIENTS.stream().map(Ingredient::getId).collect(java.util.stream.Collectors.toSet());
        when(ingredientRepository.findAllById(IDS)).thenReturn(List.copyOf(INGREDIENTS));
        var newProduct = new ProductCreateDTO(NAME, DESCRIPTION, URL, PRICE, STOCK, IDS);
        var response = productService.createProduct(newProduct);
        var ids_ingredients = INGREDIENTS.stream().map(Ingredient::getId).collect(java.util.stream.Collectors.toSet());
        assertEquals(response, new ProductDTO(ID, NAME, DESCRIPTION, URL, PRICE, STOCK, ids_ingredients));
    }
}
package ar.uba.fi.ingsoft1.product_example.products;

import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.products.service.ProductService;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductIngredientCreateRequestDTO;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.any;

class ProductServiceTest {

    private ProductRepository productRepository;
    private IngredientRepository ingredientRepository;

    private ProductService productService;

    private static final long ID = 1;
    private static final String NAME = "Product Name";
    private static final String DESCRIPTION = "Product Description";
    private static final String URL = "http://example.com/product";
    private static final Double PRICE = 100.0;

    @BeforeEach
    void setup() {
        productRepository = mock(ProductRepository.class);
        ingredientRepository = mock(IngredientRepository.class);
        Product mockProduct = new Product(NAME, DESCRIPTION, URL, PRICE);
        mockProduct.setId(ID);
        when(productRepository.save(any(Product.class))).thenReturn(mockProduct);

        productService = new ProductService(productRepository, ingredientRepository);
    }

    @Test
    void createWritesToDatabase() {
        List<ProductIngredientCreateRequestDTO> ingredients = List.of(
            new ProductIngredientCreateRequestDTO(1L, 1.0)
        );
        
        var ingredientList = List.of(new Ingredient("Ingredient 1", 100));
        when(ingredientRepository.findAllById(List.of(1L))).thenReturn(ingredientList);
        
        var newProduct = new ProductCreateDTO(NAME, DESCRIPTION, URL, PRICE, ingredients);
        productService.createProduct(newProduct);
        
        verify(productRepository).save(any(Product.class));
    }

    @Test
    void createReturnsCreatedProduct() {
        List<ProductIngredientCreateRequestDTO> ingredients = List.of(
            new ProductIngredientCreateRequestDTO(1L, 1.0)
        );
        
        var ingredientList = List.of(new Ingredient("Ingredient 1", 100));
        when(ingredientRepository.findAllById(List.of(1L))).thenReturn(ingredientList);
        
        var newProduct = new ProductCreateDTO(NAME, DESCRIPTION, URL, PRICE, ingredients);
        var response = productService.createProduct(newProduct);
        
        assertEquals(ID, response.id());
        assertEquals(NAME, response.name());
        assertEquals(DESCRIPTION, response.description());
        assertEquals(URL, response.urlImage());
        assertEquals(PRICE, response.price());
    }
}
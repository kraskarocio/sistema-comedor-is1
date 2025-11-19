package ar.uba.fi.ingsoft1.product_example.products.service;

import ar.uba.fi.ingsoft1.product_example.category.CategoryRepository;
import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
import ar.uba.fi.ingsoft1.product_example.common.exception.DuplicatedIngredientException;
import ar.uba.fi.ingsoft1.product_example.common.services.ImageService;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductIngredientCreateRequestDTO;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.any;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private IngredientRepository ingredientRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private ProductService productService;

    private static final long ID = 1L;
    private static final String NAME = "Coca Cola";
    private static final String DESCRIPTION = "Late 330ml";
    private static final String URL = "https://example.com/cocacola";
    private static final Double PRICE = 150.0;

    private Product mockProduct;

    @BeforeEach
    void setup() {
        productRepository = mock(ProductRepository.class);
        ingredientRepository = mock(IngredientRepository.class);
        categoryRepository = mock(CategoryRepository.class);
        ImageService imageService = mock(ImageService.class);

        productService = new ProductService(
                productRepository,
                ingredientRepository,
                categoryRepository,
                imageService
        );

        Product mockProduct = new Product(NAME, DESCRIPTION, URL, PRICE);
        mockProduct.setId(ID);
    }

    @Test
    void createWritesToDatabase() throws DuplicatedIngredientException {
        var ingredients = List.of(new ProductIngredientCreateRequestDTO(1L, 1.0));
        var categoryIds = List.of(10L);

        when(ingredientRepository.findById(1L))
                .thenReturn(Optional.of(new Ingredient("Sugar", 100)));

        when(categoryRepository.findById(10L))
                .thenReturn(Optional.of(new Category("Beverages")));

        var newProduct = new ProductCreateDTO(
                NAME, DESCRIPTION, URL, PRICE, ingredients, categoryIds
        );

        productService.createProduct(newProduct);

        verify(productRepository).save(any(Product.class));
    }

    @Test
    void createReturnsCreatedProduct() throws DuplicatedIngredientException {
        var ingredients = List.of(new ProductIngredientCreateRequestDTO(1L, 1.0));
        var categoryIds = List.of(10L);

        when(ingredientRepository.findById(1L))
                .thenReturn(Optional.of(new Ingredient("Sugar", 100)));

        when(categoryRepository.findById(10L))
                .thenReturn(Optional.of(new Category("Beverages")));

        var newProduct = new ProductCreateDTO(
                NAME, DESCRIPTION, URL, PRICE, ingredients, categoryIds
        );

        var response = productService.createProduct(newProduct);

        assertEquals(ID, response.id());
        assertEquals(NAME, response.name());
        assertEquals(DESCRIPTION, response.description());
        assertEquals(URL, response.urlImage());
        assertEquals(PRICE, response.price());
        assertNotNull(response.ingredients());
        assertNotNull(response.categories());
    }

    @Test
    void createThrowsWhenIngredientDuplicated() {
        var ingredients = List.of(
                new ProductIngredientCreateRequestDTO(1L, 1.0),
                new ProductIngredientCreateRequestDTO(1L, 2.0)
        );

        var dto = new ProductCreateDTO(NAME, DESCRIPTION, URL, PRICE, ingredients, List.of());

				when(productRepository.save(any(Product.class))).thenReturn(mockProduct);

				assertThrows(DuplicatedIngredientException.class,
								() -> productService.createProduct(dto));
		}

    @Test
    void getProductByIdReturnsProductDTO() {
        var product = new Product(NAME, DESCRIPTION, URL, PRICE);
        product.setId(ID);

        when(productRepository.findById(ID)).thenReturn(Optional.of(product));

        var result = productService.getProductById(ID);

        assertTrue(result.isPresent());
        assertEquals(NAME, result.get().name());
    }

    @Test
    void getProductByIdReturnsEmptyWhenNotFound() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        var result = productService.getProductById(99L);

        assertTrue(result.isEmpty());
    }
}

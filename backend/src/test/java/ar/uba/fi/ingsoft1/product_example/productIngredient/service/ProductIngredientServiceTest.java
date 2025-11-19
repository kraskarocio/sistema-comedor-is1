package ar.uba.fi.ingsoft1.product_example.productIngredient.service;

import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.productingredient.ProductIngredientRepository;
import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;
import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredientId;
import ar.uba.fi.ingsoft1.product_example.productingredient.service.ProductIngredientService;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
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

@ExtendWith(MockitoExtension.class)
class ProductIngredientServiceTest {

    @Mock
    private ProductIngredientRepository productIngredientRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private IngredientRepository ingredientRepository;

    @InjectMocks
    private ProductIngredientService service;

    private Product product;
    private Ingredient ingredient;
    private ProductIngredient productIngredient;

    @BeforeEach
    void setup() {
        product = new Product();
        product.setId(1L);

        ingredient = new Ingredient();
        ingredient.setId(10L);

        productIngredient = new ProductIngredient(product, ingredient, 5.0);
    }

    @Test
    void getAllProductIngredients_returnsMappedList() {
        when(productIngredientRepository.findAll()).thenReturn(List.of(productIngredient));

        List<ProductIngredientDTO> result = service.getAllProductIngredients();

        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).productId());
        assertEquals(10L, result.get(0).ingredientId());
        assertEquals(5.0, result.get(0).quantity());
    }

    @Test
    void getIngredientsByProductId_returnsMappedList() {
        when(productIngredientRepository.findByProductId(1L)).thenReturn(List.of(productIngredient));

        List<ProductIngredientDTO> result = service.getIngredientsByProductId(1L);

        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).productId());
    }

    @Test
    void getProductsByIngredientId_returnsMappedList() {
        when(productIngredientRepository.findByIngredientId(10L)).thenReturn(List.of(productIngredient));

        List<ProductIngredientDTO> result = service.getProductsByIngredientId(10L);

        assertEquals(1, result.size());
        assertEquals(10L, result.get(0).ingredientId());
    }

    @Test
    void addIngredientToProduct_successful() {
        ProductIngredientCreateDTO createDTO = new ProductIngredientCreateDTO(1L, 10L, 3.0);

        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(ingredientRepository.findById(10L)).thenReturn(Optional.of(ingredient));
        when(productIngredientRepository.save(any(ProductIngredient.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Optional<ProductIngredientDTO> result = service.addIngredientToProduct(createDTO);

        assertTrue(result.isPresent());
        assertEquals(1L, result.get().productId());
        assertEquals(10L, result.get().ingredientId());
        assertEquals(3.0, result.get().quantity());
    }

    @Test
    void updateProductIngredient_successful() {
        ProductIngredientUpdateDTO updateDTO = new ProductIngredientUpdateDTO(Optional.of(8.0));
        ProductIngredientId id = new ProductIngredientId(1L, 10L);

        when(productIngredientRepository.findById(id)).thenReturn(Optional.of(productIngredient));
        when(productIngredientRepository.save(any(ProductIngredient.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Optional<ProductIngredientDTO> result = service.updateProductIngredient(1L, 10L, updateDTO);

        assertTrue(result.isPresent());
        assertEquals(8.0, result.get().quantity());
    }

    @Test
    void removeIngredientFromProduct_successful() {
        ProductIngredientId id = new ProductIngredientId(1L, 10L);
        when(productIngredientRepository.findById(id)).thenReturn(Optional.of(productIngredient));

        Optional<ProductIngredientDTO> result = service.removeIngredientFromProduct(1L, 10L);

        assertTrue(result.isPresent());
        assertEquals(1L, result.get().productId());
        verify(productIngredientRepository).delete(productIngredient);
    }
}

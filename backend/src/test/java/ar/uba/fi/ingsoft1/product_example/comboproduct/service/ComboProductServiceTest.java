package ar.uba.fi.ingsoft1.product_example.comboproduct.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import ar.uba.fi.ingsoft1.product_example.comboproduct.ComboProductRepository;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProductId;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;

@ExtendWith(MockitoExtension.class)
class ComboProductServiceTest {

    @Mock
    private ComboProductRepository comboProductRepository;

    @Mock
    private ComboRepository comboRepository;

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ComboProductService comboProductService;

    private Combo combo;
    private Product product;
    private ComboProduct comboProduct;
    private ComboProductId comboProductId;

    @BeforeEach
    void setUp() {
        combo = new Combo("Combo 1", "Description", "url", 100.0);
        combo.setId(1L);

        product = new Product();
        product.setId(2L);
        product.setName("Product 1");

        comboProductId = new ComboProductId(1L, 2L);
        comboProduct = new ComboProduct(combo, product, 2.0);
        comboProduct.setId(comboProductId);
    }

    @Test
    void getAllComboProducts() {
        when(comboProductRepository.findAll()).thenReturn(List.of(comboProduct));

        List<ComboProductDTO> result = comboProductService.getAllComboProducts();

        assertEquals(1, result.size());
        assertEquals(combo.getId(), result.get(0).comboId());
        assertEquals(product.getId(), result.get(0).productId());
        assertEquals(comboProduct.getQuantity(), result.get(0).quantity());
    }

    @Test
    void getProductsByComboId() {
        when(comboProductRepository.findByComboId(1L)).thenReturn(List.of(comboProduct));

        List<ComboProductDTO> result = comboProductService.getProductsByComboId(1L);

        assertEquals(1, result.size());
        assertEquals(combo.getId(), result.get(0).comboId());
        assertEquals(product.getId(), result.get(0).productId());
        assertEquals(comboProduct.getQuantity(), result.get(0).quantity());
    }

    @Test
    void getCombosByProductId() {
        when(comboProductRepository.findByProductId(2L)).thenReturn(List.of(comboProduct));

        List<ComboProductDTO> result = comboProductService.getCombosByProductId(2L);

        assertEquals(1, result.size());
        assertEquals(combo.getId(), result.get(0).comboId());
        assertEquals(product.getId(), result.get(0).productId());
        assertEquals(comboProduct.getQuantity(), result.get(0).quantity());
    }

    @Test
    void addProductToComboSuccessfully() {
        when(comboRepository.findById(1L)).thenReturn(Optional.of(combo));
        when(productRepository.findById(2L)).thenReturn(Optional.of(product));
        when(comboProductRepository.save(any(ComboProduct.class))).thenReturn(comboProduct);

        ComboProductCreateDTO createDTO = new ComboProductCreateDTO(1L, 2L, 2.0);

        Optional<ComboProductDTO> result = comboProductService.addProductToCombo(createDTO);

        assertTrue(result.isPresent());
        assertEquals(combo.getId(), result.get().comboId());
        assertEquals(product.getId(), result.get().productId());
        assertEquals(2.0, result.get().quantity());
    }

    @Test
    void addProductToComboWithInvalidCombo() {
        when(comboRepository.findById(999L)).thenReturn(Optional.empty());

        ComboProductCreateDTO createDTO = new ComboProductCreateDTO(999L, 2L, 2.0);

        Optional<ComboProductDTO> result = comboProductService.addProductToCombo(createDTO);

        assertFalse(result.isPresent());
    }

    @Test
    void updateComboProductSuccessfully() throws Exception {
        when(comboProductRepository.findById(comboProductId)).thenReturn(Optional.of(comboProduct));
        when(comboProductRepository.save(any(ComboProduct.class))).thenReturn(comboProduct);

        ComboProductUpdateDTO updateDTO = new ComboProductUpdateDTO(Optional.of(3.0));
        Optional<ComboProductDTO> result = comboProductService.updateComboProduct(1L, 2L, updateDTO);

        assertTrue(result.isPresent());
        assertEquals(3.0, result.get().quantity());
    }

    @Test
    void updateNonExistingComboProduct() throws Exception {
        ComboProductId nonExistingId = new ComboProductId(999L, 999L);
        when(comboProductRepository.findById(nonExistingId)).thenReturn(Optional.empty());

        ComboProductUpdateDTO updateDTO = new ComboProductUpdateDTO(Optional.of(3.0));

        Optional<ComboProductDTO> result = comboProductService.updateComboProduct(999L, 999L, updateDTO);

        assertFalse(result.isPresent());
    }

    @Test
    void removeProductFromComboSuccessfully() {
        when(comboProductRepository.findById(comboProductId)).thenReturn(Optional.of(comboProduct));
        doNothing().when(comboProductRepository).delete(comboProduct);

        boolean result = comboProductService.removeProductFromCombo(1L, 2L);

        assertTrue(result);
        verify(comboProductRepository).delete(comboProduct);
    }

    @Test
    void removeNonExistingProductFromCombo() {
        ComboProductId nonExistingId = new ComboProductId(999L, 999L);
        when(comboProductRepository.findById(nonExistingId)).thenReturn(Optional.empty());

        boolean result = comboProductService.removeProductFromCombo(999L, 999L);

        assertFalse(result);
        verify(comboProductRepository, never()).delete(any());
    }
}
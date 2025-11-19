package ar.uba.fi.ingsoft1.product_example.comboproduct.service;

import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.ComboProductRepository;
import ar.uba.fi.ingsoft1.product_example.comboproduct.ComboProductRepository;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProductId;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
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

    @BeforeEach
    void setup() {
        combo = new Combo("Combo 1", "Combo description", "http://image.com/image.jpg", 100.0);
        combo.setId(1L);

        product = new Product("Product 1", "Product description", "http://image.com/product.jpg", 50.0);
        product.setId(1L);

        comboProduct = new ComboProduct(combo, product, 2.0);
    }

    @Test
    void getAllComboProducts_ReturnsList() {
    void getAllComboProducts_ReturnsList() {
        when(comboProductRepository.findAll()).thenReturn(List.of(comboProduct));

        List<ComboProductDTO> result = comboProductService.getAllComboProducts();

        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).comboId());
        assertEquals(1L, result.get(0).productId());
        assertEquals(2.0, result.get(0).quantity());
        assertEquals(1L, result.get(0).comboId());
        assertEquals(1L, result.get(0).productId());
        assertEquals(2.0, result.get(0).quantity());
    }

    @Test
    void getProductsByComboId_ReturnsList() {
    void getProductsByComboId_ReturnsList() {
        when(comboProductRepository.findByComboId(1L)).thenReturn(List.of(comboProduct));

        List<ComboProductDTO> result = comboProductService.getProductsByComboId(1L);

        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).comboId());
        assertEquals(1L, result.get(0).comboId());
    }

    @Test
    void getCombosByProductId_ReturnsList() {
        when(comboProductRepository.findByProductId(1L)).thenReturn(List.of(comboProduct));
    void getCombosByProductId_ReturnsList() {
        when(comboProductRepository.findByProductId(1L)).thenReturn(List.of(comboProduct));

        List<ComboProductDTO> result = comboProductService.getCombosByProductId(1L);
        List<ComboProductDTO> result = comboProductService.getCombosByProductId(1L);

        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).productId());
        assertEquals(1L, result.get(0).productId());
    }

    @Test
    void addProductToCombo_Success() {
        ComboProductCreateDTO createDTO = new ComboProductCreateDTO(1L, 1L, 2.0);

    void addProductToCombo_Success() {
        ComboProductCreateDTO createDTO = new ComboProductCreateDTO(1L, 1L, 2.0);

        when(comboRepository.findById(1L)).thenReturn(Optional.of(combo));
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(comboProductRepository.save(any(ComboProduct.class))).thenReturn(comboProduct);

        Optional<ComboProductDTO> result = comboProductService.addProductToCombo(createDTO);

        assertTrue(result.isPresent());
        assertEquals(1L, result.get().comboId());
        assertEquals(1L, result.get().productId());
        assertEquals(1L, result.get().comboId());
        assertEquals(1L, result.get().productId());
        assertEquals(2.0, result.get().quantity());
    }

    @Test
    void addProductToCombo_Failure_NoCombo() {
        ComboProductCreateDTO createDTO = new ComboProductCreateDTO(99L, 1L, 2.0);
    void addProductToCombo_Failure_NoCombo() {
        ComboProductCreateDTO createDTO = new ComboProductCreateDTO(99L, 1L, 2.0);

        when(comboRepository.findById(99L)).thenReturn(Optional.empty());
        when(comboRepository.findById(99L)).thenReturn(Optional.empty());

        Optional<ComboProductDTO> result = comboProductService.addProductToCombo(createDTO);

        assertFalse(result.isPresent());
    }

    @Test
    void addProductToCombo_Failure_NoProduct() {
        ComboProductCreateDTO createDTO = new ComboProductCreateDTO(1L, 99L, 2.0);

        when(comboRepository.findById(1L)).thenReturn(Optional.of(combo));
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        Optional<ComboProductDTO> result = comboProductService.addProductToCombo(createDTO);

        assertFalse(result.isPresent());
    }

    @Test
    void updateComboProduct_Success() {
    void addProductToCombo_Failure_NoProduct() {
        ComboProductCreateDTO createDTO = new ComboProductCreateDTO(1L, 99L, 2.0);

        when(comboRepository.findById(1L)).thenReturn(Optional.of(combo));
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        Optional<ComboProductDTO> result = comboProductService.addProductToCombo(createDTO);

        assertFalse(result.isPresent());
    }

    @Test
    void updateComboProduct_Success() {
        ComboProductUpdateDTO updateDTO = new ComboProductUpdateDTO(Optional.of(3.0));
        ComboProduct updatedProduct = new ComboProduct(combo, product, 3.0);

        when(comboProductRepository.findById(new ComboProductId(1L, 1L))).thenReturn(Optional.of(comboProduct));
        when(comboProductRepository.save(any(ComboProduct.class))).thenReturn(updatedProduct);

        Optional<ComboProductDTO> result = comboProductService.updateComboProduct(1L, 1L, updateDTO);
        ComboProduct updatedProduct = new ComboProduct(combo, product, 3.0);

        when(comboProductRepository.findById(new ComboProductId(1L, 1L))).thenReturn(Optional.of(comboProduct));
        when(comboProductRepository.save(any(ComboProduct.class))).thenReturn(updatedProduct);

        Optional<ComboProductDTO> result = comboProductService.updateComboProduct(1L, 1L, updateDTO);

        assertTrue(result.isPresent());
        assertEquals(3.0, result.get().quantity());
        verify(comboProductRepository).save(any(ComboProduct.class));
        verify(comboProductRepository).save(any(ComboProduct.class));
    }

    @Test
    void updateComboProduct_NotFound() {
    void updateComboProduct_NotFound() {
        ComboProductUpdateDTO updateDTO = new ComboProductUpdateDTO(Optional.of(3.0));

        when(comboProductRepository.findById(new ComboProductId(1L, 1L))).thenReturn(Optional.empty());

        Optional<ComboProductDTO> result = comboProductService.updateComboProduct(1L, 1L, updateDTO);
        when(comboProductRepository.findById(new ComboProductId(1L, 1L))).thenReturn(Optional.empty());

        Optional<ComboProductDTO> result = comboProductService.updateComboProduct(1L, 1L, updateDTO);

        assertFalse(result.isPresent());
        verify(comboProductRepository, never()).save(any());
        verify(comboProductRepository, never()).save(any());
    }

    @Test
    void removeProductFromCombo_Success() {

        Long comboId = 1L;
        Long productId = 1L;

        var combo = new Combo();
        combo.setId(comboId);

        var product = new Product();
        product.setId(productId);

        var comboProduct = new ComboProduct(combo, product, 2.0);

        var comboProductId = new ComboProductId(comboId, productId);

        when(comboProductRepository.findById(comboProductId))
                .thenReturn(Optional.of(comboProduct));
    void removeProductFromCombo_Success() {

        Long comboId = 1L;
        Long productId = 1L;

        var combo = new Combo();
        combo.setId(comboId);

        var product = new Product();
        product.setId(productId);

        var comboProduct = new ComboProduct(combo, product, 2.0);

        var comboProductId = new ComboProductId(comboId, productId);

        when(comboProductRepository.findById(comboProductId))
                .thenReturn(Optional.of(comboProduct));

        Optional<ComboProductDTO> result = comboProductService.removeProductFromCombo(comboId, productId);
        Optional<ComboProductDTO> result = comboProductService.removeProductFromCombo(comboId, productId);

        assertTrue(result.isPresent());
        assertEquals(comboId, result.get().comboId());
        assertEquals(productId, result.get().productId());
        assertEquals(2.0, result.get().quantity());

        assertTrue(result.isPresent());
        assertEquals(comboId, result.get().comboId());
        assertEquals(productId, result.get().productId());
        assertEquals(2.0, result.get().quantity());

        verify(comboProductRepository).delete(comboProduct);
    }

    @Test
    void removeProductFromCombo_NotFound() {
        var comboProductId = new ComboProductId(1L, 1L);

        when(comboProductRepository.findById(comboProductId))
                .thenReturn(Optional.empty());
    void removeProductFromCombo_NotFound() {
        var comboProductId = new ComboProductId(1L, 1L);

        when(comboProductRepository.findById(comboProductId))
                .thenReturn(Optional.empty());

        Optional<ComboProductDTO> result = comboProductService.removeProductFromCombo(1L, 1L);
        Optional<ComboProductDTO> result = comboProductService.removeProductFromCombo(1L, 1L);

        assertFalse(result.isPresent());
        assertFalse(result.isPresent());
        verify(comboProductRepository, never()).delete(any());
    }


}


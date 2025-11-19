package ar.uba.fi.ingsoft1.product_example.combos.service;

import ar.uba.fi.ingsoft1.product_example.category.CategoryRepository;
import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboCreateDTO;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboDTO;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboSearchDTO;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboProductCreateRequestDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.category.CategoryRepository;
import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboCreateDTO;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboDTO;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboSearchDTO;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboProductCreateRequestDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ComboServiceTest {

    @Mock
    private ComboRepository comboRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ComboService comboService;

    private Combo combo1;


    @BeforeEach
    void setup() {
    void setup() {
        combo1 = new Combo("Combo 1", "Description 1", "url1", 100.0);
        combo1.setId(1L);
        combo1.setComboProducts(Set.of());
    }

    @Test
    void createCombo_Successfully() {
        when(comboRepository.save(any(Combo.class))).thenReturn(combo1);

        ComboCreateDTO createDTO = new ComboCreateDTO(
                "Combo 1",
                "Description 1",
                "url1",
                100.0,
                List.of(),
                List.of()
        );

        ComboDTO result = comboService.createCombo(createDTO);

        assertEquals(combo1.getId(), result.id());
        assertEquals(combo1.getName(), result.name());
        assertEquals(combo1.getDescription(), result.description());
        assertEquals(combo1.getUrlImage(), result.urlImage());
        assertEquals(combo1.getPrice(), result.price());
        verify(comboRepository).save(any(Combo.class));
    }

    @Test
    void getComboById_Existing() {
        when(comboRepository.findById(1L)).thenReturn(Optional.of(combo1));

        Optional<ComboDTO> result = comboService.getComboById(1L);

        assertTrue(result.isPresent());
        assertEquals(combo1.getId(), result.get().id());
        assertEquals(combo1.getName(), result.get().name());
    }

    @Test
    void getComboById_NotFound() {
    void getComboById_NotFound() {
        when(comboRepository.findById(999L)).thenReturn(Optional.empty());

        Optional<ComboDTO> result = comboService.getComboById(999L);

        assertFalse(result.isPresent());
    }

    @Test
    void getCombos_ReturnsList() {
    void getCombos_ReturnsList() {
        when(comboRepository.findByNameContaining("")).thenReturn(List.of(combo1));

        List<ComboDTO> result = comboService.getCombos(new ComboSearchDTO(Optional.empty()));

        assertEquals(1, result.size());
        assertEquals(combo1.getId(), result.get(0).id());
    }

    @Test
    void getCombosPaginated_WithCategory_ReturnsPage() {
    void getCombosPaginated_WithCategory_ReturnsPage() {
        Pageable pageable = PageRequest.of(0, 10, Sort.by("name").ascending());
        Page<Combo> page = new PageImpl<>(List.of(combo1), pageable, 1);


        when(comboRepository.findAll(any(Specification.class), any(Pageable.class))).thenReturn(page);

        Page<ComboDTO> result = comboService.getCombosPaginated(
                0, 10, "name", "asc", Optional.of("Combo 1"), Optional.of(1L)
        );
        Page<ComboDTO> result = comboService.getCombosPaginated(
                0, 10, "name", "asc", Optional.of("Combo 1"), Optional.of(1L)
        );

        assertNotNull(result);
        assertNotNull(result);
        assertEquals(1, result.getContent().size());
        assertEquals(combo1.getName(), result.getContent().get(0).name());
    }


    @Test
    void updateCombo_Existing() {
    void updateCombo_Existing() {
        when(comboRepository.findById(1L)).thenReturn(Optional.of(combo1));
        when(comboRepository.save(any(Combo.class))).thenReturn(combo1);

        ComboUpdateDTO updateDTO = new ComboUpdateDTO(
                Optional.of("Updated Combo"),
                Optional.of("Updated Description"),
                Optional.of("updated-url"),
                Optional.of(150.0),
                Optional.empty(),
                Optional.empty()
                Optional.of("Updated Combo"),
                Optional.of("Updated Description"),
                Optional.of("updated-url"),
                Optional.of(150.0),
                Optional.empty(),
                Optional.empty()
        );

        Optional<ComboDTO> result = comboService.updateCombo(1L, updateDTO);

        assertTrue(result.isPresent());
        assertEquals("Updated Combo", result.get().name());
        assertEquals(150.0, result.get().price());
        verify(comboRepository).save(any(Combo.class));
        verify(comboRepository).save(any(Combo.class));
    }

    @Test
    void updateCombo_NonExisting() {
    void updateCombo_NonExisting() {
        when(comboRepository.findById(999L)).thenReturn(Optional.empty());

        ComboUpdateDTO updateDTO = new ComboUpdateDTO(
                Optional.of("Updated Combo"),
                Optional.of("Updated Description"),
                Optional.of("updated-url"),
                Optional.of(150.0),
                Optional.empty(),
                Optional.empty()
                Optional.of("Updated Combo"),
                Optional.of("Updated Description"),
                Optional.of("updated-url"),
                Optional.of(150.0),
                Optional.empty(),
                Optional.empty()
        );

        Optional<ComboDTO> result = comboService.updateCombo(999L, updateDTO);

        assertFalse(result.isPresent());
        verify(comboRepository, never()).save(any());
        verify(comboRepository, never()).save(any());
    }

    @Test
    void deleteCombo_Successfully() {
        Combo combo = new Combo("Combo", "Desc", "url", 100.0);
        combo.setId(1L);
        when(comboRepository.findById(1L)).thenReturn(Optional.of(combo));
        assertDoesNotThrow(() -> comboService.deleteCombo(1L));
        verify(comboRepository).delete(combo);
    }

    @Test
    void deleteCombo_FailsGracefully() {
        Combo combo = new Combo("Combo", "Desc", "url", 100.0);
        combo.setId(999L);
        when(comboRepository.findById(999L)).thenReturn(Optional.of(combo));
        doThrow(new RuntimeException("DB error")).when(comboRepository).delete(combo);
        assertThrows(RuntimeException.class, () -> comboService.deleteCombo(999L));
        verify(comboRepository).delete(combo);
    }
}

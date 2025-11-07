package ar.uba.fi.ingsoft1.product_example.ingredient.service;

import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.*;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.*;
import org.springframework.data.repository.CrudRepository;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class IngredientServiceTest {

    @Mock
    private IngredientRepository ingredientRepository;

    @InjectMocks
    private IngredientService ingredientService;

    private Ingredient ingrediente1;

    @BeforeEach
    void setup() {
        ingrediente1 = new Ingredient("Tomate", 50);
        ingrediente1.setId(1L);
    }

    @Test
    void createIngredient_Successfully() {
        when(ingredientRepository.save(any(Ingredient.class))).thenReturn(ingrediente1);

        IngredientCreateDTO createDTO = new IngredientCreateDTO("Tomate", 50);

        IngredientDTO result = ingredientService.createIngredient(createDTO);

        assertEquals(1L, result.id());
        assertEquals("Tomate", result.name());
        assertEquals(50, result.stock());
        verify(ingredientRepository).save(any(Ingredient.class));
    }

    @Test
    void getIngredientById_Existing() {
        when(ingredientRepository.findById(1L)).thenReturn(Optional.of(ingrediente1));

        Optional<IngredientDTO> result = ingredientService.getIngredientById(1L);

        assertTrue(result.isPresent());
        assertEquals(1L, result.get().id());
        assertEquals("Tomate", result.get().name());
    }

    @Test
    void getIngredientById_NotFound() {
        when(ingredientRepository.findById(999L)).thenReturn(Optional.empty());

        Optional<IngredientDTO> result = ingredientService.getIngredientById(999L);

        assertFalse(result.isPresent());
    }

    @Test
    void getIngredients_ReturnsList() {
        when(ingredientRepository.findByNameContaining("")).thenReturn(List.of(ingrediente1));

        IngredientSearchDTO searchDTO = new IngredientSearchDTO(Optional.empty());
        List<IngredientDTO> result = ingredientService.getIngredients(searchDTO);

        assertEquals(1, result.size());
        assertEquals("Tomate", result.get(0).name());
    }

    @Test
    void getIngredientsPaginated_ReturnsPage() {
        Pageable pageable = PageRequest.of(0, 10, Sort.by("name").ascending());
        Page<Ingredient> page = new PageImpl<>(List.of(ingrediente1), pageable, 1);

        when(ingredientRepository.findAll(any(org.springframework.data.jpa.domain.Specification.class),
                any(Pageable.class)))
                .thenReturn(page);

        Page<IngredientDTO> result = ingredientService.getIngredientsPaginated(
                0, 10, "name", "asc", Optional.empty()
        );

        assertNotNull(result);
        assertEquals(1, result.getContent().size());
        assertEquals("Tomate", result.getContent().get(0).name());
    }

    @Test
    void updateIngredient_Existing() {
        when(ingredientRepository.findById(1L)).thenReturn(Optional.of(ingrediente1));
        when(ingredientRepository.save(any(Ingredient.class))).thenReturn(ingrediente1);

        IngredientUpdateDTO updateDTO = new IngredientUpdateDTO(Optional.of("Tomate Cherry"), Optional.of(60));

        Optional<IngredientDTO> result = ingredientService.updateIngredient(1L, updateDTO);

        assertTrue(result.isPresent());
        assertEquals("Tomate Cherry", result.get().name());
        assertEquals(60, result.get().stock());
        verify(ingredientRepository).save(any(Ingredient.class));
    }

    @Test
    void updateIngredient_NonExisting() {
        when(ingredientRepository.findById(999L)).thenReturn(Optional.empty());

        IngredientUpdateDTO updateDTO = new IngredientUpdateDTO(Optional.of("Pepino"), Optional.of(40));

        Optional<IngredientDTO> result = ingredientService.updateIngredient(999L, updateDTO);

        assertFalse(result.isPresent());
        verify(ingredientRepository, never()).save(any());
    }

    @Test
    void deleteIngredient_Existing() {
        when(ingredientRepository.findById(1L)).thenReturn(Optional.of(ingrediente1));

        Optional<IngredientDTO> result = ingredientService.deleteIngredient(1L);

        assertTrue(result.isPresent());
        assertEquals("Tomate", result.get().name());

        verify((CrudRepository<Ingredient, Long>) ingredientRepository).delete(any(Ingredient.class));
    }

    @Test
    void deleteIngredient_NotExisting() {
        when(ingredientRepository.findById(999L)).thenReturn(Optional.empty());

        Optional<IngredientDTO> result = ingredientService.deleteIngredient(999L);

        assertFalse(result.isPresent());
        verify((CrudRepository<Ingredient, Long>) ingredientRepository, never()).delete(any(Ingredient.class));
    }

}

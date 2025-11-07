package ar.uba.fi.ingsoft1.product_example.category.service;

import ar.uba.fi.ingsoft1.product_example.category.CategoryRepository;
import ar.uba.fi.ingsoft1.product_example.category.DTO.*;
import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
import ar.uba.fi.ingsoft1.product_example.common.exception.UniqueCategoryException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private CategoryService categoryService;

    private Category category1;

    @BeforeEach
    void setup() {
        category1 = new Category("Verduras");
        category1.setId(1L);
    }

    @Test
    void createCategory_Successfully() throws UniqueCategoryException {
        when(categoryRepository.existsByName("Verduras")).thenReturn(false);
        when(categoryRepository.save(any(Category.class))).thenReturn(category1);

        CategoryCreateDTO createDTO = new CategoryCreateDTO("Verduras");

        CategoryDTO result = categoryService.createCategory(createDTO);

        assertEquals(1L, result.id());
        assertEquals("Verduras", result.name());
        verify(categoryRepository).save(any(Category.class));
    }

    @Test
    void createCategory_ThrowsUniqueCategoryException() {
        when(categoryRepository.existsByName("Verduras")).thenReturn(true);

        CategoryCreateDTO createDTO = new CategoryCreateDTO("Verduras");

        assertThrows(UniqueCategoryException.class, () -> categoryService.createCategory(createDTO));
        verify(categoryRepository, never()).save(any());
    }

    @Test
    void getCategoryById_Existing() {
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category1));

        Optional<CategoryDTO> result = categoryService.getCategoryById(1L);

        assertTrue(result.isPresent());
        assertEquals(1L, result.get().id());
        assertEquals("Verduras", result.get().name());
    }

    @Test
    void getCategoryById_NotFound() {
        when(categoryRepository.findById(999L)).thenReturn(Optional.empty());

        Optional<CategoryDTO> result = categoryService.getCategoryById(999L);

        assertFalse(result.isPresent());
    }

    @Test
    void getCategories_ReturnsList() {
        when(categoryRepository.findByNameContaining("")).thenReturn(List.of(category1));

        CategorySearchDTO searchDTO = new CategorySearchDTO(Optional.empty());
        List<CategoryDTO> result = categoryService.getCategories(searchDTO);

        assertEquals(1, result.size());
        assertEquals("Verduras", result.get(0).name());
    }

    @Test
    void getCategoriesPaginated_ReturnsPage() {
        Page<Category> page = new PageImpl<>(List.of(category1), PageRequest.of(0, 10, Sort.by("name").ascending()), 1);

        when(categoryRepository.findAll(any(org.springframework.data.jpa.domain.Specification.class),
                any(org.springframework.data.domain.Pageable.class)))
                .thenReturn(page);

        Page<CategoryDTO> result = categoryService.getCategoriesPaginated(0, 10, "name", "asc", Optional.empty());

        assertNotNull(result);
        assertEquals(1, result.getContent().size());
        assertEquals("Verduras", result.getContent().get(0).name());
    }

    @Test
    void updateCategory_Existing() throws UniqueCategoryException {
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category1));
        when(categoryRepository.existsByName("Hortalizas")).thenReturn(false);
        when(categoryRepository.save(any(Category.class))).thenReturn(category1);

        CategoryUpdateDTO updateDTO = new CategoryUpdateDTO(Optional.of("Hortalizas"));

        Optional<CategoryDTO> result = categoryService.updateCategory(1L, updateDTO);

        assertTrue(result.isPresent());
        assertEquals("Hortalizas", result.get().name());
        verify(categoryRepository).save(any(Category.class));
    }

    @Test
    void updateCategory_NonExisting() throws UniqueCategoryException {
        when(categoryRepository.findById(999L)).thenReturn(Optional.empty());

        CategoryUpdateDTO updateDTO = new CategoryUpdateDTO(Optional.of("Frutas"));

        Optional<CategoryDTO> result = categoryService.updateCategory(999L, updateDTO);

        assertFalse(result.isPresent());
        verify(categoryRepository, never()).save(any());
    }

    @Test
    void deleteCategory_Existing() {
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category1));

        Optional<CategoryDTO> result = categoryService.deleteCategory(1L);

        assertTrue(result.isPresent());
        assertEquals("Verduras", result.get().name());
        verify(categoryRepository).delete(any(Category.class));
    }

    @Test
    void deleteCategory_NotExisting() {
        when(categoryRepository.findById(999L)).thenReturn(Optional.empty());

        Optional<CategoryDTO> result = categoryService.deleteCategory(999L);

        assertFalse(result.isPresent());
        verify(categoryRepository, never()).delete(any(Category.class));
    }
}

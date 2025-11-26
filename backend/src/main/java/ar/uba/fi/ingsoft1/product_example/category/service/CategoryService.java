package ar.uba.fi.ingsoft1.product_example.category.service;

import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryCreateDTO;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryDTO;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategorySearchDTO;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.common.PaginationUtils;
import ar.uba.fi.ingsoft1.product_example.common.SearchCriteriaDTO;
import ar.uba.fi.ingsoft1.product_example.common.exception.UniqueCategoryException;
import ar.uba.fi.ingsoft1.product_example.category.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<CategoryDTO> getCategories(CategorySearchDTO filter) {
        return categoryRepository.findByNameContaining(filter.name().orElse(""))
                .stream()
                .map(CategoryDTO::new)
                .toList();
    }

    public Page<CategoryDTO> getCategoriesPaginated(
            int page, int size, String sortBy, String sortDir, Optional<String> name) {
        SearchCriteriaDTO searchCriteria = new SearchCriteriaDTO(name, Optional.empty());
        return PaginationUtils.getPaginatedResults(
                categoryRepository,
                CategoryDTO::new,
                page,
                size,
                sortBy,
                sortDir,
                searchCriteria
        );
    }

    public Optional<CategoryDTO> getCategoryById(long id) {
        return categoryRepository.findById(id).map(CategoryDTO::new);
    }

    public CategoryDTO createCategory(CategoryCreateDTO data) {
        if (categoryRepository.existsByName(data.name())) {
            throw new UniqueCategoryException(data.name());
        }
        var category = data.asCategory();
        return new CategoryDTO(categoryRepository.save(category));
    }

    public Optional<CategoryDTO> updateCategory(Long id, CategoryUpdateDTO update) {
        return categoryRepository.findById(id)
                .map(category -> {
                    if (update.name().isPresent() &&
                            !update.name().get().equals(category.getName()) &&
                            categoryRepository.existsByName(update.name().get())) {
                        throw new UniqueCategoryException(update.name().get());
                    }
                    return update.applyTo(category);
                })
                .map(categoryRepository::save)
                .map(CategoryDTO::new);
    }

    public Optional<CategoryDTO> deleteCategory(Long id) {
        return categoryRepository.findById(id)
                .map(category -> {
                    categoryRepository.delete(category);
                    return new CategoryDTO(category);
                });
    }
    public boolean isEmpty() {
        return categoryRepository.findAll().isEmpty();
    }
}

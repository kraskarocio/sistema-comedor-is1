package ar.uba.fi.ingsoft1.product_example.category.controller;

import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryCreateDTO;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryDTO;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategorySearchDTO;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.category.service.CategoryService;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/category")
@Validated
@RequiredArgsConstructor
@Tag(name = "Categories")
public class CategoryRestController {

    private final CategoryService categoryService;

    @GetMapping
    public List<CategoryDTO> getCategories(CategorySearchDTO filter) {
        return categoryService.getCategories(filter);
    }

    @GetMapping("/pageable")
    public Page<CategoryDTO> getCategoriesPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam Optional<String> name
    ) {
        return categoryService.getCategoriesPaginated(page, size, sortBy, sortDir, name);
    }

    @GetMapping("/{id:[0-9]+}")
    public ResponseEntity<CategoryDTO> getCategoryById(@PathVariable long id) {
        return categoryService.getCategoryById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryDTO createCategory(
            @NonNull @RequestBody CategoryCreateDTO data
    ) {
        return categoryService.createCategory(data);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<CategoryDTO> updateCategory(
            @PathVariable Long id,
            @NonNull @RequestBody CategoryUpdateDTO data
    ) {
        return categoryService.updateCategory(id, data)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        return categoryService.deleteCategory(id)
                .map(category -> ResponseEntity.noContent().<Void>build())
                .orElse(ResponseEntity.notFound().build());
    }
}

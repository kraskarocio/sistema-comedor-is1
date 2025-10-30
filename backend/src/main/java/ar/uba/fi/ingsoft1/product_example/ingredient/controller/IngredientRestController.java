package ar.uba.fi.ingsoft1.product_example.ingredient.controller;

import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientSearchDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.service.IngredientService;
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
@RequestMapping("/ingredients")
@Validated
@RequiredArgsConstructor
@Tag(name = "Ingredients")
public class IngredientRestController {
    private final IngredientService ingredientService;

    @GetMapping
    public List<IngredientDTO> getIngredients(IngredientSearchDTO filter) {
        return ingredientService.getIngredients(filter);
    }

    @GetMapping(value = "/pageable")
    public Page<IngredientDTO> getIngredientsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam Optional<String> name
    ) {
        return ingredientService.getIngredientsPaginated(page, size, sortBy, sortDir, name);
    }

    @GetMapping(value = "/{id:[0-9]+}")
    public ResponseEntity<IngredientDTO> getIngredientById(@PathVariable long id) {
        return ingredientService.getIngredientById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public IngredientDTO createIngredient(
            @NonNull @RequestBody IngredientCreateDTO data
    ) {
        return ingredientService.createIngredient(data);
    }

    @PatchMapping("/{id}")
    public Optional<IngredientDTO> updateIngredient(
            @PathVariable Long id,
            @NonNull @RequestBody IngredientUpdateDTO data
    ) {
        return ingredientService.updateIngredient(id, data);
    }

    @DeleteMapping("/{id}")
    public Optional<IngredientDTO> deleteIngredient(@PathVariable Long id) {
        return ingredientService.deleteIngredient(id);
    }
}

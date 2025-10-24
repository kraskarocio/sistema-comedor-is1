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

    /**
     * Obtiene todos los ingredientes que coinciden con el filtro.
     *
     * @param filter DTO con criterios de búsqueda (opcional)
     * @return Lista de IngredientDTO que cumplen con el filtro
     */
    @GetMapping
    public List<IngredientDTO> getIngredients(IngredientSearchDTO filter) {
        return ingredientService.getIngredients(filter);
    }

    /**
     * Obtiene ingredientes paginados y ordenados según los parámetros.
     *
     * @param page Número de página (0-indexed)
     * @param size Cantidad de elementos por página
     * @param sortBy Campo por el cual ordenar
     * @param sortDir Dirección del orden ("asc" o "desc")
     * @param name Nombre opcional para filtrar los ingredientes
     * @return Página de IngredientDTO con contenido y metadatos de paginación
     */
    @GetMapping("/paginable")
    public Page<IngredientDTO> getIngredientsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam Optional<String> name
    ) {
        return ingredientService.getIngredientsPaginated(page, size, sortBy, sortDir, name);
    }

    /**
     * Obtiene un ingrediente por su id.
     *
     * @param id Id del ingrediente a buscar
     * @return ResponseEntity con el IngredientDTO si se encuentra, 404 si no
     */
    @GetMapping("/{id}")
    public ResponseEntity<IngredientDTO> getIngredientById(@PathVariable long id) {
        return ingredientService.getIngredientById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    /**
     * Crea un nuevo ingrediente.
     *
     * @param data DTO con los datos del ingrediente a crear
     * @return IngredientDTO del ingrediente recién creado
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public IngredientDTO createIngredient(
            @NonNull @RequestBody IngredientCreateDTO data
    ) {
        return ingredientService.createIngredient(data);
    }

    /**
     * Actualiza un ingrediente existente.
     *
     * @param id Id del ingrediente a actualizar
     * @param data DTO con los datos a actualizar
     * @return Optional con el IngredientDTO actualizado si existía
     */
    @PatchMapping("/{id}")
    public Optional<IngredientDTO> updateProduct(
            @PathVariable Long id,
            @NonNull @RequestBody IngredientUpdateDTO data
    ) {
        return ingredientService.updateIngredient(id, data);
    }

    /**
     * Elimina un ingrediente por su id.
     *
     * @param id Id del ingrediente a eliminar
     * @return Optional con el IngredientDTO eliminado si existía
     */
    @DeleteMapping("/{id}")
    public Optional<IngredientDTO> deleteIngredient(@PathVariable Long id) {
        return ingredientService.deleteIngredient(id);
    }
}

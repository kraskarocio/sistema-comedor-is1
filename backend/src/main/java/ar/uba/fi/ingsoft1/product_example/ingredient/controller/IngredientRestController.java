package ar.uba.fi.ingsoft1.product_example.ingredient.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientSearchDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.service.IngredientService;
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
@Tag(name = "Ingredients", description = "Endpoints for managing ingredients")
public class IngredientRestController {

    private final IngredientService ingredientService;

    @Operation(
            summary = "Get all ingredients",
            description = "Retrieves a list of all ingredients. Optionally filters by given parameters."
    )
    @ApiResponse(responseCode = "200", description = "List of ingredients successfully retrieved")
    @GetMapping
    public List<IngredientDTO> getIngredients(IngredientSearchDTO filter) {
        return ingredientService.getIngredients(filter);
    }

    @Operation(
            summary = "Get paginated ingredients",
            description = "Retrieves ingredients in a paginated and sortable way, with optional name filtering."
    )
    @ApiResponse(responseCode = "200", description = "Page of ingredients successfully retrieved")
    @GetMapping("/paginable")
    public Page<IngredientDTO> getIngredientsPaginated(
            @Parameter(description = "Page number (0-indexed)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Number of items per page") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Field to sort by") @RequestParam(defaultValue = "name") String sortBy,
            @Parameter(description = "Sort direction ('asc' or 'desc')") @RequestParam(defaultValue = "asc") String sortDir,
            @Parameter(description = "Optional ingredient name to filter by") @RequestParam Optional<String> name
    ) {
        return ingredientService.getIngredientsPaginated(page, size, sortBy, sortDir, name);
    }

    @Operation(
            summary = "Get ingredient by ID",
            description = "Retrieves a single ingredient by its unique ID."
    )
    @ApiResponse(responseCode = "200", description = "Ingredient found and returned")
    @ApiResponse(responseCode = "404", description = "Ingredient not found")
    @GetMapping("/{id}")
    public ResponseEntity<IngredientDTO> getIngredientById(
            @Parameter(description = "ID of the ingredient to retrieve") @PathVariable long id
    ) {
        return ingredientService.getIngredientById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @Operation(
            summary = "Create a new ingredient",
            description = "Creates and saves a new ingredient in the system. " +
                    "Accessible only to users with the 'ADMIN' role."
    )
    @ApiResponse(responseCode = "201", description = "Ingredient successfully created",
            content = @Content(schema = @Schema(implementation = IngredientDTO.class)))
    @ApiResponse(responseCode = "403", description = "Forbidden - User does not have ADMIN privileges")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public IngredientDTO createIngredient(
            @NonNull @RequestBody IngredientCreateDTO data
    ) {
        return ingredientService.createIngredient(data);
    }

    @Operation(
            summary = "Update an existing ingredient",
            description = "Updates an ingredient by its ID with the provided data. " +
                    "Accessible only to users with the 'ADMIN' role."
    )
    @ApiResponse(responseCode = "200", description = "Ingredient successfully updated")
    @ApiResponse(responseCode = "403", description = "Forbidden - User does not have ADMIN privileges")
    @ApiResponse(responseCode = "404", description = "Ingredient not found")
    @PatchMapping("/{id}")
    public ResponseEntity<IngredientDTO> updateProduct(
            @Parameter(description = "ID of the ingredient to update") @PathVariable Long id,
            @NonNull @RequestBody IngredientUpdateDTO data
    ) {
        return ingredientService.updateIngredient(id, data)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @Operation(
            summary = "Delete an ingredient",
            description = "Deletes an ingredient by its ID. " +
                    "Accessible only to users with the 'ADMIN' role."
    )
    @ApiResponse(responseCode = "204", description = "Ingredient successfully deleted")
    @ApiResponse(responseCode = "403", description = "Forbidden - User does not have ADMIN privileges")
    @ApiResponse(responseCode = "404", description = "Ingredient not found")
    @ApiResponse(responseCode = "409", description = "Ingredient cannot delete")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIngredient(
            @Parameter(description = "ID of the ingredient to delete") @PathVariable Long id
    ) {
        return ingredientService.deleteIngredient(id)
                .map(ingredient -> ResponseEntity.noContent().<Void>build())
                .orElse(ResponseEntity.notFound().build());
    }
}

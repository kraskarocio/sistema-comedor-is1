package ar.uba.fi.ingsoft1.product_example.ingredient.service;

import ar.uba.fi.ingsoft1.product_example.common.exception.CannotDeleteUsedItemException;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientSearchDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.common.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
@RequiredArgsConstructor
public class IngredientService {

    private final IngredientRepository ingredientRepository;

    /**
     * Retrieves all ingredients, optionally filtering by name.
     *
     * @param filter DTO that may contain a name to filter by.
     * @return List of IngredientDTO that match the filter.
     */
    public List<IngredientDTO> getIngredients(IngredientSearchDTO filter) {
        return ingredientRepository
                .findByNameContaining(filter.name().orElse(""))
                .stream()
                .map(IngredientDTO::new)
                .toList();
    }

    /**
     * Retrieves paginated and sorted ingredients according to parameters.
     *
     * @param page Page number (0-indexed).
     * @param size Number of items per page.
     * @param sortBy Field to sort by.
     * @param sortDir Sort direction ("asc" or "desc").
     * @param name Optional name to filter ingredients.
     * @return Page of IngredientDTO with content and pagination metadata.
     */
    public Page<IngredientDTO> getIngredientsPaginated(int page, int size, String sortBy, String sortDir, Optional<String> name) {
        SearchCriteriaDTO searchCriteria = new SearchCriteriaDTO(name, Optional.empty());
        return PaginationUtils.getPaginatedResults(
                ingredientRepository,
                IngredientDTO::new,
                page,
                size,
                sortBy,
                sortDir,
                searchCriteria
        );
    }

    /**
     * Retrieves an ingredient by its ID.
     *
     * @param id ID of the ingredient to search.
     * @return Optional with IngredientDTO if found, empty if not found.
     */
    public Optional<IngredientDTO> getIngredientById(long id) {
        return ingredientRepository.findById(id)
                .map(IngredientDTO::new);
    }

    /**
     * Creates a new ingredient in the database.
     *
     * @param data DTO with the data of the ingredient to create.
     * @return IngredientDTO of the created ingredient.
     */
    public IngredientDTO createIngredient(IngredientCreateDTO data) {
        var ingredient = data.asIngredient();
        return new IngredientDTO(ingredientRepository.save(ingredient));
    }

    /**
     * Updates an existing ingredient.
     *
     * @param id ID of the ingredient to update.
     * @param update DTO with the data to update.
     * @return Optional with updated IngredientDTO, empty if the ingredient does not exist.
     */
    public Optional<IngredientDTO> updateIngredient(Long id, IngredientUpdateDTO update) {
        return ingredientRepository.findById(id)
                .map(existing -> update.applyTo(existing))
                .map(ingredientRepository::save)
                .map(IngredientDTO::new);
    }

    /**
     * Deletes an ingredient by its ID.
     *
     * @param id ID of the ingredient to delete.
     * @return Optional with IngredientDTO of the deleted ingredient, empty if not found.
     */
    public Optional<IngredientDTO> deleteIngredient(Long id) {
        return ingredientRepository.findById(id)
                .map(existing -> {
                    if (existing.hasProducts()) {
                        throw new CannotDeleteUsedItemException(existing.getName());
                    }
                    ingredientRepository.delete(existing);
                    return new IngredientDTO(existing);
                });
    }
    public boolean isEmpty() {
        return ingredientRepository.findAll().isEmpty();
    }
}

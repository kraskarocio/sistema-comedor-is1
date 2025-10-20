package ar.uba.fi.ingsoft1.product_example.ingredient.service;

import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientSearchDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
@RequiredArgsConstructor
public class IngredientService {
    final private IngredientRepository ingredientRepository;

    public List<IngredientDTO> getIngredients(IngredientSearchDTO filter) {
        return ingredientRepository
                .findByNameContaining(filter.name().orElse(""))
                .stream()
                .map(IngredientDTO::new)
                .toList();
    }

    public Optional<IngredientDTO> getIngredientById(long id) {
        return ingredientRepository.findById(id).map(IngredientDTO::new);
    }

    public IngredientDTO createIngredient(IngredientCreateDTO data) {
        var product = data.asIngredient();
        return new IngredientDTO(ingredientRepository.save(product));
    }

    public Optional<IngredientDTO> updateIngredient(Long id, IngredientUpdateDTO update) {
        return ingredientRepository.findById(id)
                .map(update::applyTo)
                .map(ingredientRepository::save)
                .map(IngredientDTO::new);
    }

    public Optional<IngredientDTO> deleteIngredient(Long id) {
        return ingredientRepository.findById(id)
                .map(ingredient -> {
                    ingredientRepository.delete(ingredient);
                    return new IngredientDTO(ingredient);
                });
    }

}

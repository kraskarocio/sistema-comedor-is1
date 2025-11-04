package ar.uba.fi.ingsoft1.product_example.ingredient.service;

import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientSearchDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.orders.domain.Order;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItem;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.common.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import java.util.HashMap;
import java.util.List;
import java.util.Optional;
import java.util.Map;

@Service
@Transactional
@RequiredArgsConstructor
public class IngredientService {
    final private IngredientRepository ingredientRepository;
    final private ProductRepository productRepository;
    final private ComboRepository comboRepository;

    /**
     * Obtiene todos los ingredientes, opcionalmente filtrando por nombre.
     *
     * @param filter DTO que puede contener un nombre para filtrar.
     * @return Lista de IngredientDTO que cumplen el filtro.
     */
    public List<IngredientDTO> getIngredients(IngredientSearchDTO filter) {
        return ingredientRepository
                .findByNameContaining(filter.name().orElse(""))
                .stream()
                .map(IngredientDTO::new)
                .toList();
    }

    /**
     * Obtiene ingredientes paginados y ordenados según los parámetros.
     *
     * @param page Número de página (0-indexed).
     * @param size Cantidad de elementos por página.
     * @param sortBy Campo por el cual ordenar.
     * @param sortDir Dirección del orden ("asc" o "desc").
     * @param name Nombre opcional para filtrar los ingredientes.
     * @return Página de IngredientDTO con contenido y metadatos de paginación.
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
     * Obtiene un ingrediente por su ID.
     *
     * @param id ID del ingrediente a buscar.
     * @return Optional con IngredientDTO si se encuentra, vacío si no existe.
     */
    public Optional<IngredientDTO> getIngredientById(long id) {
        return ingredientRepository.findById(id).map(IngredientDTO::new);
    }

    /**
     * Crea un nuevo ingrediente en la base de datos.
     *
     * @param data DTO con los datos del ingrediente a crear.
     * @return IngredientDTO del ingrediente creado.
     */
    public IngredientDTO createIngredient(IngredientCreateDTO data) {
        var product = data.asIngredient();
        return new IngredientDTO(ingredientRepository.save(product));
    }


    /**
     * Actualiza un ingrediente existente.
     *
     * @param id ID del ingrediente a actualizar.
     * @param update DTO con los datos a actualizar.
     * @return Optional con IngredientDTO actualizado, vacío si el ingrediente no existe.
     */
    public Optional<IngredientDTO> updateIngredient(Long id, IngredientUpdateDTO update) {
        return ingredientRepository.findById(id)
                .map(update::applyTo)
                .map(ingredientRepository::save)
                .map(IngredientDTO::new);
    }



    /**
     * Elimina un ingrediente por su ID.
     *
     * @param id ID del ingrediente a eliminar.
     * @return Optional con IngredientDTO del ingrediente eliminado, vacío si no existe.
     */
    public Optional<IngredientDTO> deleteIngredient(Long id) {
        return ingredientRepository.findById(id)
                .map(ingredient -> {
                    ingredientRepository.delete(ingredient);
                    return new IngredientDTO(ingredient);
                });
    }

    public void discountIngredientsForOrder(Order order) {
        Map<Long, Double> ingredientTotals = new HashMap<>();

        for (OrderItem item : order.getItems()) {
            if (item.getType().equalsIgnoreCase("PRODUCT")) {
                productRepository.findById(item.getReferenceId()).ifPresent(product -> {
                    accumulateIngredients(ingredientTotals, product, item.getQuantity());
                });
            } else if (item.getType().equalsIgnoreCase("COMBO")) {
                comboRepository.findById(item.getReferenceId()).ifPresent(combo -> {
                    combo.getProducts().forEach(pc -> {
                        accumulateIngredients(ingredientTotals, pc, item.getQuantity());
                    });
                });
            }
        }

        for (Map.Entry<Long, Double> entry : ingredientTotals.entrySet()) {
            Ingredient ingredient = ingredientRepository.findById(entry.getKey())
                    .orElseThrow(() -> new RuntimeException("Ingredient not found."));

            ingredient.setStock(ingredient.getStock() - entry.getValue().intValue());
            ingredientRepository.save(ingredient);
        }
    }

    private void accumulateIngredients(Map<Long, Double> totals, Product product, int productQuantity) {
        product.getIngredients().forEach(ingredientUsage -> {
            Long ingredientId = ingredientUsage.getId();
            Double total = productQuantity * product.getIngredientUsage(ingredientId);
            totals.merge(ingredientId, total, Double::sum);
        });
    }
}



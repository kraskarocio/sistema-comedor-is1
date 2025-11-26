package ar.uba.fi.ingsoft1.product_example.products.service;

import ar.uba.fi.ingsoft1.product_example.common.exception.CannotDeleteUsedItemException;
import ar.uba.fi.ingsoft1.product_example.common.exception.DuplicatedIngredientException;
import ar.uba.fi.ingsoft1.product_example.common.services.ImageService;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductIngredientCreateRequestDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductSearchDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.common.PaginationUtils;
import ar.uba.fi.ingsoft1.product_example.common.SearchCriteriaDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;

import java.util.HashSet;
import java.util.Set;
import java.util.List;
import java.util.Optional;
import ar.uba.fi.ingsoft1.product_example.category.CategoryRepository;

@Service
@Transactional
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final IngredientRepository ingredientRepository;
    private final CategoryRepository categoryRepository;
    private final ImageService imageService;

    public List<ProductDTO> getProducts(ProductSearchDTO filter) {
        return productRepository
                .findByNameContaining(filter.name().orElse(""))
                .stream()
                .map(ProductDTO::new)
                .toList();
    }

    public Page<ProductDTO> getProductsPaginated(int page, int size, String sortBy, String sortDir, Optional<String> name, Optional<Long> categoryId) {
        SearchCriteriaDTO searchCriteria = new SearchCriteriaDTO(name, categoryId);
        return PaginationUtils.getPaginatedResults(
                productRepository,
                ProductDTO::new,
                page,
                size,
                sortBy,
                sortDir,
                searchCriteria
        );
    }

    public Optional<ProductDTO> getProductById(long id) {
        return productRepository.findById(id).map(ProductDTO::new);
    }

    public ProductDTO createProduct(ProductCreateDTO data) throws DuplicatedIngredientException {
        var product = productRepository.save(data.asProduct());
        addIngredientsToProduct(product, data.ingredients());
        addCategoriesToProduct(product, data.categoryIds());
        return new ProductDTO(product);
    }

    private void addCategoriesToProduct(Product product, List<Long> categoryIds) {
        if (categoryIds == null || categoryIds.isEmpty()) return;
        categoryIds.forEach(categoryId -> categoryRepository.findById(categoryId)
                .ifPresent(category -> product.getCategories().add(category)));
    }

    private void addIngredientsToProduct(Product product, List<ProductIngredientCreateRequestDTO> ingredients)
            throws DuplicatedIngredientException {
        if (ingredients == null || ingredients.isEmpty()) return;

        Set<Long> seenIngredientIds = new HashSet<>();

        for (var ingredientRequest : ingredients) {
            if (ingredientRequest == null || ingredientRequest.ingredientId() == null) continue;

            Long ingredientId = ingredientRequest.ingredientId();

            if (!seenIngredientIds.add(ingredientId)) {
                throw new DuplicatedIngredientException(product.getId());
            }

            ingredientRepository.findById(ingredientId)
                    .ifPresent(ingredient -> {
                        var productIngredient = new ProductIngredient(
                                product,
                                ingredient,
                                ingredientRequest.quantity()
                        );
                        product.getProductIngredients().add(productIngredient);
                    });
        }
    }

    public Optional<ProductDTO> updateProduct(Long id, ProductUpdateDTO update) throws DuplicatedIngredientException {
        return productRepository.findById(id)
                .map(product -> {
                    update.applyTo(product);
                    update.ingredients().ifPresent(ingredients -> {
                        product.getProductIngredients().clear();
                        addIngredientsToProduct(product, ingredients);
                    });
                    update.categoryIds().ifPresent(categoryIds -> {
                        product.getCategories().clear();
                        addCategoriesToProduct(product, categoryIds);
                    });
                    return productRepository.save(product);
                })
                .map(ProductDTO::new);
    }

    public Optional<ProductDTO> deleteProduct(Long id) {
        return productRepository.findById(id)
                .map(product -> {
                    if (product.hasCombos()) {
                        throw new CannotDeleteUsedItemException(product.getName());
                    }
                    if (product.getUrlImage() != null && !product.getUrlImage().isEmpty()) {
                        imageService.deleteImageFromUrl(product.getUrlImage());
                    }
                    productRepository.delete(product);
                    return new ProductDTO(product);
                });
    }
    public boolean isEmpty() {
        return productRepository.findAll().isEmpty();
    }
}

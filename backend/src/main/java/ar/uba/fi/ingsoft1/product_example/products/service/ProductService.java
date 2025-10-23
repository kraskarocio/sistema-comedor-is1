package ar.uba.fi.ingsoft1.product_example.products.service;

import ar.uba.fi.ingsoft1.product_example.common.exception.DuplicatedIngredientException;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductIngredientCreateRequestDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductSearchDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.HashSet;
import java.util.Set;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final IngredientRepository ingredientRepository;

    public List<ProductDTO> getProducts(ProductSearchDTO filter) {
        return productRepository
                .findByNameContaining(filter.name().orElse(""))
                .stream()
                .map(ProductDTO::new)
                .toList();
    }

    public Page<ProductDTO> getProductsPaginated(int page, int size, String sortBy, String sortDir, Optional<String> name) {
        Sort sort = sortDir.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);
        String nameFilter = name.orElse("");

        return productRepository.findByNameContainingIgnoreCase(nameFilter, pageable)
                .map(ProductDTO::new);
    }

    public Optional<ProductDTO> getProductById(long id) {
        return productRepository.findById(id).map(ProductDTO::new);
    }

    public ProductDTO createProduct(ProductCreateDTO data) throws DuplicatedIngredientException {
        var product = productRepository.save(data.asProduct());
        productRepository.flush(); 
        List<ProductIngredientCreateRequestDTO> ingredients = data.ingredients();
        addIngredientsToProduct(product, ingredients);
        productRepository.flush();
        return new ProductDTO(product);
    }

    private void addIngredientsToProduct(Product product, List<ProductIngredientCreateRequestDTO> ingredients)
            throws DuplicatedIngredientException {
        if (ingredients == null || ingredients.isEmpty()) return;

        Set<Long> seenIngredientIds = new HashSet<>();

        for (var ingredientRequest : ingredients) {
            if (ingredientRequest == null || ingredientRequest.ingredientId() == null) continue;

            Long ingredientId = ingredientRequest.ingredientId();

            if (!seenIngredientIds.add(ingredientId)) {
                throw new DuplicatedIngredientException(product.getId(), ingredientId);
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
                    return productRepository.save(product);
                })
                .map(ProductDTO::new);
    }


    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
}

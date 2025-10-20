package ar.uba.fi.ingsoft1.product_example.products;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
class ProductService {

    private final ProductRepository productRepository;
    private final IngredientRepository ingredientRepository;

    public List<ProductDTO> getProducts(ProductSearchDTO filter) {
        return productRepository
                .findByNameContaining(filter.name().orElse(""))
                .stream()
                .map(ProductDTO::new)
                .toList();
    }

    public Optional<ProductDTO> getProductById(long id) {
        return productRepository.findById(id).map(ProductDTO::new);
    }

    public ProductDTO createProduct(ProductCreateDTO data) {
        Set<Ingredient> ingredientObjects = data.ingredients() != null 
            ? ingredientRepository.findAllById(data.ingredients())
                .stream()
                .collect(Collectors.toSet())
            : Set.of();
            
        var product = data.asProduct(ingredientObjects);
        return new ProductDTO(productRepository.save(product));
    }

    public Optional<ProductDTO> updateProduct(Long id, ProductUpdateDTO update) {
        return productRepository.findById(id)
                .map(update::applyTo)
                .map(productRepository::save)
                .map(ProductDTO::new);
    }
    public Optional<ProductDTO> addIngredientToProduct(Long productId, Long ingredientId) {
        return productRepository.findById(productId)
            .flatMap(product -> ingredientRepository.findById(ingredientId)
                .map(ingredient -> {
                    product.getIngredients().add(ingredient);
                    return new ProductDTO(productRepository.save(product));
                }));
    }
    public void deleteIngredientFromProduct(Long productId, Long ingredientId) {
        productRepository.findById(productId)
            .ifPresent(product -> {
                product.getIngredients().removeIf(ingredient -> ingredient.getId().equals(ingredientId));
                productRepository.save(product);
            });
    }
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
}

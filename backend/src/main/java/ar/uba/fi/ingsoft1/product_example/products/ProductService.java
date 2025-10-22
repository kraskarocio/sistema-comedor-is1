package ar.uba.fi.ingsoft1.product_example.products;

import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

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
        var product = productRepository.save(data.asProduct());
        productRepository.flush();
        List<ProductCreateDTO.ProductIngredientCreateRequest> ingredients = data.ingredients();
        addIngredientsToProduct(product, ingredients);
        productRepository.flush();
        return new ProductDTO(product);
    }
    private void addIngredientsToProduct(Product product, List<ProductCreateDTO.ProductIngredientCreateRequest> ingredients) {
        if (ingredients == null || ingredients.isEmpty()) return;
        for (var ingredientRequest : ingredients) {
            if (ingredientRequest != null && ingredientRequest.ingredientId() != null) {
                ingredientRepository.findById(ingredientRequest.ingredientId())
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
    }

    public Optional<ProductDTO> updateProduct(Long id, ProductUpdateDTO update) {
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

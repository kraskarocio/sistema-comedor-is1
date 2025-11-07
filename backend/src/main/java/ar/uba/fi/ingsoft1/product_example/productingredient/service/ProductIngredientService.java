package ar.uba.fi.ingsoft1.product_example.productingredient.service;

import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.productingredient.ProductIngredientRepository;
import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredient;
import ar.uba.fi.ingsoft1.product_example.productingredient.domain.ProductIngredientId;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
@RequiredArgsConstructor
public class ProductIngredientService {

    private final ProductIngredientRepository productIngredientRepository;
    private final ProductRepository productRepository;
    private final IngredientRepository ingredientRepository;

    public List<ProductIngredientDTO> getAllProductIngredients() {
        return productIngredientRepository.findAll()
                .stream()
                .map(ProductIngredientDTO::new)
                .toList();
    }

    public List<ProductIngredientDTO> getIngredientsByProductId(Long productId) {
        return productIngredientRepository.findByProductId(productId)
                .stream()
                .map(ProductIngredientDTO::new)
                .toList();
    }

    public List<ProductIngredientDTO> getProductsByIngredientId(Long ingredientId) {
        return productIngredientRepository.findByIngredientId(ingredientId)
                .stream()
                .map(ProductIngredientDTO::new)
                .toList();
    }

    public Optional<ProductIngredientDTO> addIngredientToProduct(ProductIngredientCreateDTO data) {
        return productRepository.findById(data.productId())
                .flatMap(product -> ingredientRepository.findById(data.ingredientId())
                        .map(ingredient -> {
                            var productIngredient = new ProductIngredient(
                                    product, ingredient, data.quantity()
                            );
                            return new ProductIngredientDTO(
                                    productIngredientRepository.save(productIngredient)
                            );
                        }));
    }

    public Optional<ProductIngredientDTO> updateProductIngredient(
            Long productId,
            Long ingredientId,
            ProductIngredientUpdateDTO update) {

        var id = new ProductIngredientId(productId, ingredientId);
        return productIngredientRepository.findById(id)
                .map(existing -> update.applyTo(existing))
                .map(productIngredientRepository::save)
                .map(ProductIngredientDTO::new);
    }

    public Optional<ProductIngredientDTO> removeIngredientFromProduct(Long productId, Long ingredientId) {
        var id = new ProductIngredientId(productId, ingredientId);
        return productIngredientRepository.findById(id)
                .map(productIngredient -> {
                    productIngredientRepository.delete(productIngredient);
                    return new ProductIngredientDTO(productIngredient);
                });
    }
}

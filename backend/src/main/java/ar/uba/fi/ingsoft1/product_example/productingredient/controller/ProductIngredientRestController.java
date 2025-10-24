package ar.uba.fi.ingsoft1.product_example.productingredient.controller;

import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.service.ProductIngredientService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/product-ingredients")
@Validated
@RequiredArgsConstructor
@Tag(name = "Product Ingredients")
public class ProductIngredientRestController {
    
    private final ProductIngredientService productIngredientService;
    
    @GetMapping
    public List<ProductIngredientDTO> getAllProductIngredients() {
        return productIngredientService.getAllProductIngredients();
    }
    
    @GetMapping("/product/{productId}")
    public List<ProductIngredientDTO> getIngredientsByProductId(@PathVariable Long productId) {
        return productIngredientService.getIngredientsByProductId(productId);
    }
    
    @GetMapping("/ingredient/{ingredientId}")
    public List<ProductIngredientDTO> getProductsByIngredientId(@PathVariable Long ingredientId) {
        return productIngredientService.getProductsByIngredientId(ingredientId);
    }
    
    @PostMapping()
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<ProductIngredientDTO> addIngredientToProduct(
            @RequestBody ProductIngredientCreateDTO data) {
        return productIngredientService.addIngredientToProduct(data)
                .map(dto -> ResponseEntity.status(HttpStatus.CREATED).body(dto))
                .orElse(ResponseEntity.badRequest().build());
    }
    @PatchMapping("/{productId}/{ingredientId}")
    public ResponseEntity<ProductIngredientDTO> updateProductIngredient(
            @PathVariable Long productId,
            @PathVariable Long ingredientId,
            @RequestBody ProductIngredientUpdateDTO update) {
        return productIngredientService.updateProductIngredient(productId, ingredientId, update)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{productId}/{ingredientId}")
    public ResponseEntity<Void> removeIngredientFromProduct(
            @PathVariable Long productId,
            @PathVariable Long ingredientId) {
        boolean removed = productIngredientService.removeIngredientFromProduct(productId, ingredientId);
        return removed ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
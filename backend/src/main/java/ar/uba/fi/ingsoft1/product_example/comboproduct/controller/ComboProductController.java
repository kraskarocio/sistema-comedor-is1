package ar.uba.fi.ingsoft1.product_example.comboproduct.controller;

import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.service.ComboProductService;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/combo-products")
@Validated
@RequiredArgsConstructor
@Tag(name = "Combo Products")
public class ComboProductController {
    
    private final ComboProductService comboProductService;
    
    @GetMapping
    public List<ComboProductDTO> getAllComboProducts() {
        return comboProductService.getAllComboProducts();
    }
    
    @GetMapping("/combo/{comboId}")
    public List<ComboProductDTO> getProductsByComboId(@PathVariable Long comboId) {
        return comboProductService.getProductsByComboId(comboId);
    }
    
    @GetMapping("/product/{productId}")
    public List<ComboProductDTO> getCombosByProductId(@PathVariable Long productId) {
        return comboProductService.getCombosByProductId(productId);
    }
    
    @PostMapping()
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<ComboProductDTO> addProductToIngredient(
            @RequestBody ComboProductCreateDTO data) {
        return comboProductService.addProductToCombo(data)
                .map(dto -> ResponseEntity.status(HttpStatus.CREATED).body(dto))
                .orElse(ResponseEntity.badRequest().build());
    }
    @PatchMapping("/{comboId}/{productId}")
    public ResponseEntity<ComboProductDTO> updateComboProduct(
            @PathVariable Long comboId,
            @PathVariable Long productId,
            @RequestBody ComboProductUpdateDTO update) {
        return comboProductService.updateComboProduct(comboId, productId, update)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{comboId}/{productId}")
    public ResponseEntity<Void> removeProductFromCombo(
            @PathVariable Long comboId,
            @PathVariable Long productId) {
        boolean removed = comboProductService.removeProductFromCombo(comboId, productId);
        return removed ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}

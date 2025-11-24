package ar.uba.fi.ingsoft1.product_example.products.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import ar.uba.fi.ingsoft1.product_example.products.DTO.*;
import ar.uba.fi.ingsoft1.product_example.products.service.ProductService;

import org.springframework.data.domain.Page;
import java.util.Optional;
import java.util.List;

@RestController
@RequestMapping("/products")
@Validated
@RequiredArgsConstructor
@Tag(name = "Products", description = "Endpoints for managing products")
class ProductRestController {
    private final ProductService productService;

    @GetMapping
    @Operation(summary = "Get all products",
            description = "Retrieve a list of all products.")
    public List<ProductDTO> getProducts(ProductSearchDTO filter) {
        return productService.getProducts(filter);
    }

    @GetMapping(value = "/pageable")
    @Operation(summary = "Get products paginated",
            description = "Retrieve a paginated list of products. Supports filtering by name, category, sorting, and pagination parameters.")
    public Page<ProductDTO> getProductsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam Optional<String> name,
            @RequestParam Optional<Long> categoryId
    ) {
        return productService.getProductsPaginated(page, size, sortBy, sortDir, name, categoryId);
    }

    @GetMapping(value = "/{id}")
    @Operation(summary = "Get product by ID",
            description = "Retrieve a specific product by its ID.")
    public ResponseEntity<ProductDTO> getProductById(@PathVariable long id) {
        return productService.getProductById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new product",
            description = "Create a new product with the provided details. Ingredients can be included in the creation request.")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDTO createProduct(@NonNull @RequestBody ProductCreateDTO data) {
        return productService.createProduct(data);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update an existing product",
            description = "Update the details of an existing product identified by its ID. All fields are optional and only provided fields will be updated.")
    public ResponseEntity<ProductDTO> updateProduct(
            @PathVariable Long id,
            @RequestBody ProductUpdateDTO updateData
    ) {
        return productService.updateProduct(id, updateData)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a product",
            description = "Delete an existing product identified by its ID.")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        return productService.deleteProduct(id)
                .map(p -> ResponseEntity.noContent().<Void>build())
                .orElse(ResponseEntity.notFound().build());
    }
}

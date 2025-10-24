package ar.uba.fi.ingsoft1.product_example.products.controller;

import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.config.security.SecurityConfig;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductSearchDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.products.service.ProductService;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.doNothing;

@WebMvcTest(controllers = ProductRestController.class)
@Import({SecurityConfig.class, JwtService.class})
class ProductRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ProductService productService;

    @Test
    @WithMockUser
    void getExistingProductById() throws Exception {
        final long id = 1;
        final String name = "Name";
        final String description = "Description";
        final String urlImage = "http://example.com/product";
        final double price = 100.0;

        var dto = new ProductDTO(id, name, description, urlImage, price, List.of(), 10);
        when(productService.getProductById(id)).thenReturn(Optional.of(dto));

        var request = get("/products/" + id)
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$.id").value(id),
                jsonPath("$.name").value(name),
                jsonPath("$.description").value(description),
                jsonPath("$.urlImage").value(urlImage),
                jsonPath("$.price").value(price),
                jsonPath("$.maxStockPossible").value(10),
                jsonPath("$.ingredients").isEmpty()
        );
    }

    @Test
    @WithMockUser
    void getAbsentProductById() throws Exception {
        final long id = 1;

        when(productService.getProductById(id)).thenReturn(Optional.empty());

        var request = get("/products/" + id)
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isNotFound()
        );
    }

    @Test
    @WithMockUser
    void getAllProducts() throws Exception {
        var product1 = new ProductDTO(1L, "Product 1", "Description 1", "url1", 100.0, List.of(), 10);
        var product2 = new ProductDTO(2L, "Product 2", "Description 2", "url2", 200.0, List.of(), 20);

        when(productService.getProducts(any(ProductSearchDTO.class))).thenReturn(List.of(product1, product2));

        var request = get("/products")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$").isArray(),
                jsonPath("$.length()").value(2),
                jsonPath("$[0].id").value(1),
                jsonPath("$[0].name").value("Product 1"),
                jsonPath("$[1].id").value(2),
                jsonPath("$[1].name").value("Product 2"),
                jsonPath("$[0].ingredients").isArray(),
                jsonPath("$[0].ingredients").isEmpty(),
                jsonPath("$[1].ingredients").isEmpty()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createProductSuccessfully() throws Exception {
        var resultProduct = new ProductDTO(1L, "Name", "Description", "http://example.com/product", 100.0, List.of(), 10);
        when(productService.createProduct(any(ProductCreateDTO.class))).thenReturn(resultProduct);

        var request = post("/products")
                .content("{\"name\":\"Name\",\"description\":\"Description\",\"urlImage\":\"http://example.com/product\",\"price\":100.0,\"stock\":10}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isCreated(),
                jsonPath("$.id").value(resultProduct.id()),
                jsonPath("$.name").value(resultProduct.name()),
                jsonPath("$.description").value(resultProduct.description()),
                jsonPath("$.urlImage").value(resultProduct.urlImage()),
                jsonPath("$.price").value(resultProduct.price()),
                jsonPath("$.maxStockPossible").value(resultProduct.maxStockPossible())
        );
    }

    @Test
    @WithMockUser
    void createProductWithRegularUser() throws Exception {
        var request = post("/products")
                .content("{\"name\":\"Name\",\"description\":\"Description\",\"urlImage\":\"http://example.com/product\",\"price\":100.0,\"stock\":10}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isForbidden()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createProductWithMalformedJson() throws Exception {
        var request = post("/products")
                .content("{")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isBadRequest()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createProductWithBadJson() throws Exception {
        var request = post("/products")
                .content("\"name\": \"test\"")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isBadRequest()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateProductSuccessfully() throws Exception {
        final long id = 1;
        var updatedProduct = new ProductDTO(id, "Updated Name", "Updated Description", "http://updated.com", 150.0, List.of(), 15);
        when(productService.updateProduct(any(Long.class), any(ProductUpdateDTO.class))).thenReturn(Optional.of(updatedProduct));

        var request = patch("/products/" + id)
                .content("{\"name\":\"Updated Name\",\"description\":\"Updated Description\",\"urlImage\":\"http://updated.com\",\"price\":150.0,\"stock\":15, \"ingredients\":[]}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$.id").value(id),
                jsonPath("$.name").value("Updated Name"),
                jsonPath("$.description").value("Updated Description"),
                jsonPath("$.urlImage").value("http://updated.com"),
                jsonPath("$.price").value(150.0),
                jsonPath("$.maxStockPossible").value(15),
                jsonPath("$.ingredients").isArray(),
                jsonPath("$.ingredients").isEmpty()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateNonExistentProduct() throws Exception {
        final long id = 999;
        when(productService.updateProduct(any(Long.class), any(ProductUpdateDTO.class))).thenReturn(Optional.empty());

        var request = patch("/products/" + id)
                .content("{\"name\":\"Updated Name\"}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isNotFound()
        );
    }

    @Test
    @WithMockUser
    void updateProductWithRegularUser() throws Exception {
        final long id = 1;
        var request = patch("/products/" + id)
                .content("{\"name\":\"Updated Name\"}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isForbidden()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteProductSuccessfully() throws Exception {
        final long id = 1;
        doNothing().when(productService).deleteProduct(id);

        var request = delete("/products/" + id);
        mockMvc.perform(request).andExpectAll(
                status().isNoContent()
        );
    }

    @Test
    @WithMockUser
    void deleteProductWithRegularUser() throws Exception {
        final long id = 1;
        var request = delete("/products/" + id);
        mockMvc.perform(request).andExpectAll(
                status().isForbidden()
        );
    }

    @Test
    @WithMockUser
    void getProductsWithNameFilter() throws Exception {
        var product1 = new ProductDTO(1L, "iPhone 14", "Apple smartphone", "url1", 999.0, List.of(), 5);
        var product2 = new ProductDTO(2L, "iPhone 15", "Latest Apple phone", "url2", 1099.0, List.of(), 3);

        when(productService.getProducts(any(ProductSearchDTO.class))).thenReturn(List.of(product1, product2));

        var request = get("/products")
                .param("name", "iPhone")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$").isArray(),
                jsonPath("$.length()").value(2),
                jsonPath("$[0].name").value("iPhone 14"),
                jsonPath("$[1].name").value("iPhone 15"),
                jsonPath("$[0].maxStockPossible").value(5),
                jsonPath("$[1].maxStockPossible").value(3)
        );
    }

    @Test
    void getProductWithoutAuthentication() throws Exception {
        final long id = 1;
        when(productService.getProductById(id)).thenReturn(Optional.empty());
        
        var request = get("/products/1")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isNotFound()
        );
    }

    @Test
    void createProductWithoutAuthentication() throws Exception {
        var request = post("/products")
                .content("{\"name\":\"Product\",\"description\":\"Description\",\"urlImage\":\"http://example.com\",\"price\":100.0,\"stock\":10}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isForbidden()
        );
    }
}


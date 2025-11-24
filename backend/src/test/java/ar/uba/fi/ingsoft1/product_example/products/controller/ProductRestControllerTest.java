package ar.uba.fi.ingsoft1.product_example.products.controller;

import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.config.security.SecurityConfig;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductSearchDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.products.service.ProductService;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.mockito.Mockito;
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
        var dto = new ProductDTO(
                1L, "Coca Cola", "Can 330ml", "http://example.com/cocacola",
                150.0, List.of(), 10, List.of()
        );
        Mockito.when(productService.getProductById(1L)).thenReturn(Optional.of(dto));

        mockMvc.perform(get("/products/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Coca Cola"))
                .andExpect(jsonPath("$.description").value("Can 330ml"))
                .andExpect(jsonPath("$.urlImage").value("http://example.com/cocacola"))
                .andExpect(jsonPath("$.price").value(150.0))
                .andExpect(jsonPath("$.maxStockPossible").value(10))
                .andExpect(jsonPath("$.ingredients").isEmpty());
    }

    @Test
    @WithMockUser
    void getAbsentProductById() throws Exception {
        final long id = 1;
        when(productService.getProductById(id)).thenReturn(Optional.empty());

        mockMvc.perform(get("/products/" + id)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/products/" + id)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser
    void getAllProducts() throws Exception {
        var product1 = new ProductDTO(1L, "Coca Cola", "Can 330ml", "url1", 150.0, List.of(), 10, List.of());
        var product2 = new ProductDTO(2L, "Doritos", "Cheese Flavor", "url2", 250.0, List.of(), 5, List.of());

        when(productService.getProducts(any(ProductSearchDTO.class))).thenReturn(List.of(product1, product2));

        mockMvc.perform(get("/products")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$").isArray(),
                        jsonPath("$.length()").value(2),
                        jsonPath("$[0].id").value(1),
                        jsonPath("$[0].name").value("Coca Cola"),
                        jsonPath("$[1].id").value(2),
                        jsonPath("$[1].name").value("Doritos"),
                        jsonPath("$[0].ingredients").isEmpty(),
                        jsonPath("$[1].ingredients").isEmpty()
                );
        mockMvc.perform(get("/products")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$").isArray(),
                        jsonPath("$.length()").value(2),
                        jsonPath("$[0].id").value(1),
                        jsonPath("$[0].name").value("Coca Cola"),
                        jsonPath("$[1].id").value(2),
                        jsonPath("$[1].name").value("Doritos"),
                        jsonPath("$[0].ingredients").isEmpty(),
                        jsonPath("$[1].ingredients").isEmpty()
                );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createProductSuccessfully() throws Exception {
        var resultProduct = new ProductDTO(
                1L, "Lays Chips", "Original Flavor", "http://example.com/papaslays",
                200.0, List.of(), 8, List.of()
        );
        when(productService.createProduct(any(ProductCreateDTO.class))).thenReturn(resultProduct);

        mockMvc.perform(post("/products")
                        .content("""
                    {"name":"Lays Chips","description":"Original Flavor","urlImage":"http://example.com/papaslays","price":200.0,"ingredients":[],"categoryIds":[]}
                    """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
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
        mockMvc.perform(post("/products")
                        .content("""
                    {"name":"Lays Chips","description":"Original Flavor","urlImage":"http://example.com/papaslays","price":200.0,"ingredients":[],"categoryIds":[]}
                    """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createProductWithMalformedJson() throws Exception {
        mockMvc.perform(post("/products")
                        .content("{")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
        mockMvc.perform(post("/products")
                        .content("{")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createProductWithBadJson() throws Exception {
        mockMvc.perform(post("/products")
                        .content("\"name\": \"test\"")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
        mockMvc.perform(post("/products")
                        .content("\"name\": \"test\"")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateProductSuccessfully() throws Exception {
        final long id = 1;
        var updatedProduct = new ProductDTO(
                id, "Coca Cola Zero", "Can 330ml sugar-free", "http://example.com/cocacolazero",
                160.0, List.of(), 12, List.of()
        );
        when(productService.updateProduct(any(Long.class), any(ProductUpdateDTO.class)))
                .thenReturn(Optional.of(updatedProduct));

        mockMvc.perform(patch("/products/" + id)
                        .content("""
                    {"name":"Coca Cola Zero","description":"Can 330ml sugar-free","urlImage":"http://example.com/cocacolazero","price":160.0,"ingredients":[],"categoryIds":[]}
                    """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.id").value(id),
                        jsonPath("$.name").value("Coca Cola Zero"),
                        jsonPath("$.description").value("Can 330ml sugar-free"),
                        jsonPath("$.urlImage").value("http://example.com/cocacolazero"),
                        jsonPath("$.price").value(160.0),
                        jsonPath("$.maxStockPossible").value(12),
                        jsonPath("$.ingredients").isEmpty()
                );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateNonExistentProduct() throws Exception {
        final long id = 999;
        when(productService.updateProduct(any(Long.class), any(ProductUpdateDTO.class))).thenReturn(Optional.empty());

        mockMvc.perform(patch("/products/" + id)
                        .content("{\"name\":\"Updated Name\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
        mockMvc.perform(patch("/products/" + id)
                        .content("{\"name\":\"Updated Name\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser
    void updateProductWithRegularUser() throws Exception {
        final long id = 1;
        mockMvc.perform(patch("/products/" + id)
                        .content("{\"name\":\"Updated Name\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
        mockMvc.perform(patch("/products/" + id)
                        .content("{\"name\":\"Updated Name\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteProductSuccessfully() throws Exception {
        final long id = 1L;

        ProductDTO dummyProduct = new ProductDTO(
                id,
                "Doritos",
                "Cheese Flavor",
                "image_url",
                250.0,
                List.of(),
                5,
                List.of()
        );

        when(productService.deleteProduct(id)).thenReturn(Optional.of(dummyProduct));

        mockMvc.perform(delete("/products/" + id))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteNonExistentProduct() throws Exception {
        final long id = 999L;
        when(productService.deleteProduct(id)).thenReturn(Optional.empty());
        mockMvc.perform(delete("/products/" + id))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser
    void deleteProductWithRegularUser() throws Exception {
        mockMvc.perform(delete("/products/1"))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/products/1"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser
    void getProductsWithNameFilter() throws Exception {
        var product1 = new ProductDTO(1L, "Coca Cola", "Can 330ml", "url1", 150.0, List.of(), 10, List.of());
        var product2 = new ProductDTO(2L, "Doritos", "Cheese Flavor", "url2", 250.0, List.of(), 5, List.of());
        var product3 = new ProductDTO(3L, "Lays Chips", "Original Flavor", "url3", 200.0, List.of(), 8, List.of());

        when(productService.getProducts(any(ProductSearchDTO.class)))
                .thenReturn(List.of(product1, product2, product3));
        when(productService.getProducts(any(ProductSearchDTO.class)))
                .thenReturn(List.of(product1, product2, product3));

        mockMvc.perform(get("/products")
                        .param("name", "C")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$").isArray(),
                        jsonPath("$.length()").value(3),
                        jsonPath("$[0].name").value("Coca Cola"),
                        jsonPath("$[1].name").value("Doritos"),
                        jsonPath("$[2].name").value("Lays Chips"),
                        jsonPath("$[0].maxStockPossible").value(10),
                        jsonPath("$[1].maxStockPossible").value(5),
                        jsonPath("$[2].maxStockPossible").value(8)
                );
    }

    @Test
    void getProductWithoutAuthentication() throws Exception {
        when(productService.getProductById(1L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/products/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
        when(productService.getProductById(1L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/products/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    void createProductWithoutAuthentication() throws Exception {
        mockMvc.perform(post("/products")
                        .content("""
                    {"name":"Coca Cola","description":"Can 330ml","urlImage":"http://example.com","price":150.0,"ingredients":[],"categoryIds":[]}
                    """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }
}

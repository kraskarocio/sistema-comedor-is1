package ar.uba.fi.ingsoft1.product_example.products;

import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.config.security.SecurityConfig;
import ar.uba.fi.ingsoft1.product_example.products.controller.ProductRestController;
import ar.uba.fi.ingsoft1.product_example.products.dto.ProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.products.dto.ProductDTO;
import ar.uba.fi.ingsoft1.product_example.products.dto.ProductSearchDTO;
import ar.uba.fi.ingsoft1.product_example.products.dto.ProductUpdateDTO;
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
import java.util.Set;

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
        final int stock = 10;
        final Set<Long> ingredients = Set.of(1L, 2L);
        var dto = new ProductDTO(id, name, description, urlImage, price, stock, ingredients);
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
                jsonPath("$.stock").value(stock),
                jsonPath("$.ingredients").value(ingredients)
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
        var product1 = new ProductDTO(1L, "Product 1", "Description 1", "url1", 100.0, 10, Set.of());
        var product2 = new ProductDTO(2L, "Product 2", "Description 2", "url2", 200.0, 20, Set.of());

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
                jsonPath("$[0].ingredients").value(Set.of()),
                jsonPath("$[1].ingredients").value(Set.of())
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createProductSuccessfully() throws Exception {
        var resultProduct = new ProductDTO(1L, "Name", "Description", "http://example.com/product", 100.0, 10, Set.of());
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
                jsonPath("$.stock").value(resultProduct.stock())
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
                .content("{\"error\":1}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isBadRequest()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateProductSuccessfully() throws Exception {
        final long id = 1;
        var updatedProduct = new ProductDTO(id, "Updated Name", "Updated Description", "http://updated.com", 150.0, 15, Set.of());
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
                jsonPath("$.stock").value(15)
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
        var product1 = new ProductDTO(1L, "iPhone 14", "Apple smartphone", "url1", 999.0, 5, Set.of());
        var product2 = new ProductDTO(2L, "iPhone 15", "Latest Apple phone", "url2", 1099.0, 3, Set.of());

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
                jsonPath("$[0].ingredients").value(Set.of()),
                jsonPath("$[1].ingredients").value(Set.of())
        );
    }

    @Test
    void getProductWithoutAuthentication() throws Exception {
        var request = get("/products/1")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isForbidden() 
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
>>>>>>> f1ef0788fce3f178093539b54a6b03019dd83fed

package ar.uba.fi.ingsoft1.product_example.products;
import ar.uba.fi.ingsoft1.product_example.ingredient.IngredientRepository;
import ar.uba.fi.ingsoft1.product_example.ingredient.domain.Ingredient;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.products.service.ProductService;
import lombok.experimental.var;
import ar.uba.fi.ingsoft1.product_example.brands.Brand;
import ar.uba.fi.ingsoft1.product_example.brands.BrandRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.List;
import java.util.Set;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
@AutoConfigureMockMvc
class ProductIntegrationTest {

    @Autowired
    private ProductService productService;

    @Autowired
    private MockMvc mockMvc;

    @Test
    @WithMockUser(username = "user")
    void getAllReturnsCreatedProduct() throws Exception {
        var name1 = "Name";
        var description = "Description";
        var ingredient = new Ingredient("Ingredient", 100);
        var ids_ingredient = ingredient.getId();
        productService.createProduct(new ProductCreateDTO(name1, description, "", 100.0, 10, Set.of(ids_ingredient)));
        var request = get("/products").contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$[0].id").isNumber(),
                jsonPath("$[0].name").value("Name"),
                jsonPath("$[0].description").value("Description")
        );
    }

    @Test
    void getReturnsLatestUpdate() {
        var name1 = "First Name";
        var name2 = "Second Name";
        var description = "Description";
        var url = "http://example.com/product2";
        var price = 200.0;
        var stock = 20;

        var id = productService.createProduct(
                new ProductCreateDTO(name1, description, url, price, stock, Set.of())
        ).id();
        productService.updateProduct(
                id,
                new ProductUpdateDTO(
                    Optional.of(name2), 
                    Optional.of(description), 
                    Optional.of(url), 
                    Optional.of(price), 
                    Optional.of(stock), 
                    Optional.of(Set.of(1L))
                )
        );
        var response = productService.getProductById(id);

        assertEquals(name2, response.orElseThrow().name());
        assertEquals(description, response.orElseThrow().description());
    }
}
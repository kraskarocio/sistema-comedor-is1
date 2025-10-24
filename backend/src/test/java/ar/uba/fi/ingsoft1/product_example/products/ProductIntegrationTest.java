package ar.uba.fi.ingsoft1.product_example.products;

import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.products.service.ProductService;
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
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:testdb",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.jpa.hibernate.ddl-auto=create-drop"
    ,"ADMIN_USERNAME=admin",
    "ADMIN_PASSWORD=admin123"
})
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

    // create a product in the (in-memory) database
    productService.createProduct(new ProductCreateDTO(name1, description, "", 100.0, List.of()));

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

        // create product in DB
        var id = productService.createProduct(new ProductCreateDTO(name1, description, url, price, List.of())).id();

        // Update only basic fields (no ingredients list)
        productService.updateProduct(
            id,
            new ProductUpdateDTO(
                Optional.of(name2),
                Optional.of(description),
                Optional.of(url),
                Optional.of(price),
                Optional.empty()
            )
        );

        var response = productService.getProductById(id);

        assertEquals(name2, response.orElseThrow().name());
        assertEquals(description, response.orElseThrow().description());
    }
}
package ar.uba.fi.ingsoft1.product_example.productIngredient.controller;

import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.DTO.ProductIngredientUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.productingredient.controller.ProductIngredientRestController;
import ar.uba.fi.ingsoft1.product_example.productingredient.service.ProductIngredientService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.junit.jupiter.SpringExtension;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(SpringExtension.class)
@WebMvcTest(ProductIngredientRestController.class)
class ProductIngredientRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ProductIngredientService service;

    @Autowired
    private ObjectMapper objectMapper;

    private ProductIngredientDTO dto;

    @BeforeEach
    void setup() {
        dto = new ProductIngredientDTO(1L, 10L, 5.0);
    }

    @Test
    void getAllProductIngredients_returnsList() throws Exception {
        when(service.getAllProductIngredients()).thenReturn(List.of(dto));

        mockMvc.perform(get("/product-ingredients"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].productId").value(1L))
                .andExpect(jsonPath("$[0].ingredientId").value(10L))
                .andExpect(jsonPath("$[0].quantity").value(5.0));
    }

    @Test
    void getIngredientsByProductId_returnsList() throws Exception {
        when(service.getIngredientsByProductId(1L)).thenReturn(List.of(dto));

        mockMvc.perform(get("/product-ingredients/product/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].productId").value(1L));
    }

    @Test
    void getProductsByIngredientId_returnsList() throws Exception {
        when(service.getProductsByIngredientId(10L)).thenReturn(List.of(dto));

        mockMvc.perform(get("/product-ingredients/ingredient/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].ingredientId").value(10L));
    }

    @Test
    void addIngredientToProduct_successful() throws Exception {
        ProductIngredientCreateDTO createDTO = new ProductIngredientCreateDTO(1L, 10L, 3.0);
        ProductIngredientDTO createdDto = new ProductIngredientDTO(1L, 10L, 3.0);

        when(service.addIngredientToProduct(any(ProductIngredientCreateDTO.class)))
                .thenReturn(Optional.of(createdDto));

        mockMvc.perform(post("/product-ingredients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.productId").value(1L))
                .andExpect(jsonPath("$.ingredientId").value(10L))
                .andExpect(jsonPath("$.quantity").value(3.0));
    }

    @Test
    void addIngredientToProduct_badRequest() throws Exception {
        ProductIngredientCreateDTO createDTO = new ProductIngredientCreateDTO(1L, 10L, 3.0);

        when(service.addIngredientToProduct(any(ProductIngredientCreateDTO.class)))
                .thenReturn(Optional.empty());

        mockMvc.perform(post("/product-ingredients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createDTO)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void updateProductIngredient_successful() throws Exception {
        ProductIngredientUpdateDTO updateDTO = new ProductIngredientUpdateDTO(Optional.of(7.0));
        ProductIngredientDTO updatedDto = new ProductIngredientDTO(1L, 10L, 7.0);

        when(service.updateProductIngredient(1L, 10L, updateDTO))
                .thenReturn(Optional.of(updatedDto));

        mockMvc.perform(patch("/product-ingredients/1/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quantity").value(7.0));
    }

    @Test
    void updateProductIngredient_notFound() throws Exception {
        ProductIngredientUpdateDTO updateDTO = new ProductIngredientUpdateDTO(Optional.of(7.0));

        when(service.updateProductIngredient(1L, 10L, updateDTO))
                .thenReturn(Optional.empty());

        mockMvc.perform(patch("/product-ingredients/1/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateDTO)))
                .andExpect(status().isNotFound());
    }

    @Test
    void removeIngredientFromProduct_successful() throws Exception {
        when(service.removeIngredientFromProduct(1L, 10L))
                .thenReturn(Optional.of(dto));

        mockMvc.perform(delete("/product-ingredients/1/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.productId").value(1L));
    }

    @Test
    void removeIngredientFromProduct_notFound() throws Exception {
        when(service.removeIngredientFromProduct(1L, 10L))
                .thenReturn(Optional.empty());

        mockMvc.perform(delete("/product-ingredients/1/10"))
                .andExpect(status().isNotFound());
    }
}

package ar.uba.fi.ingsoft1.product_example.comboproduct.controller;

import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.config.security.SecurityConfig;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.service.ComboProductService;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

@WebMvcTest(controllers = ComboProductController.class)
@Import({SecurityConfig.class, JwtService.class})
class ComboProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ComboProductService comboProductService;

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getAllComboProducts() throws Exception {
        final Long comboId = 1L;
        final Long productId = 2L;
        var comboProduct = new ComboProductDTO(comboId, productId, 2.0);
        
        when(comboProductService.getAllComboProducts()).thenReturn(List.of(comboProduct));

        var request = get("/combo-products")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$").isArray(),
                jsonPath("$.length()").value(1),
                jsonPath("$[0].comboId").value(comboId),
                jsonPath("$[0].productId").value(productId),
                jsonPath("$[0].quantity").value(2.0)
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getProductsByComboId() throws Exception {
        final Long comboId = 1L;
        final Long productId = 2L;
        var comboProduct = new ComboProductDTO(comboId, productId, 2.0);

        when(comboProductService.getProductsByComboId(comboId)).thenReturn(List.of(comboProduct));

        var request = get("/combo-products/combo/" + comboId)
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$").isArray(),
                jsonPath("$.length()").value(1),
                jsonPath("$[0].comboId").value(comboId),
                jsonPath("$[0].productId").value(productId),
                jsonPath("$[0].quantity").value(2.0)
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getCombosByProductId() throws Exception {
        final Long comboId = 1L;
        final Long productId = 2L;
        var comboProduct = new ComboProductDTO(comboId, productId, 2.0);

        when(comboProductService.getCombosByProductId(productId)).thenReturn(List.of(comboProduct));

        var request = get("/combo-products/product/" + productId)
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$").isArray(),
                jsonPath("$.length()").value(1),
                jsonPath("$[0].comboId").value(comboId),
                jsonPath("$[0].productId").value(productId),
                jsonPath("$[0].quantity").value(2.0)
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void addProductToComboSuccessfully() throws Exception {
        final Long comboId = 1L;
        final Long productId = 2L;
        var comboProduct = new ComboProductDTO(comboId, productId, 2.0);

        when(comboProductService.addProductToCombo(any(ComboProductCreateDTO.class)))
                .thenReturn(Optional.of(comboProduct));

        var request = post("/combo-products")
                .content("{\"comboId\":1,\"productId\":2,\"quantity\":2.0}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isCreated(),
                jsonPath("$.comboId").value(comboId),
                jsonPath("$.productId").value(productId),
                jsonPath("$.quantity").value(2.0)
        );
    }

    @Test
    @WithMockUser
    void addProductToComboWithRegularUser() throws Exception {
        var request = post("/combo-products")
                .content("{\"comboId\":1,\"productId\":2,\"quantity\":2.0}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isForbidden()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateComboProductSuccessfully() throws Exception {
        final Long comboId = 1L;
        final Long productId = 2L;
        var comboProduct = new ComboProductDTO(comboId, productId, 3.0);

        when(comboProductService.updateComboProduct(eq(comboId), eq(productId), any(ComboProductUpdateDTO.class)))
                .thenReturn(Optional.of(comboProduct));

        var request = patch("/combo-products/" + comboId + "/" + productId)
                .content("{\"quantity\":3.0}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$.comboId").value(comboId),
                jsonPath("$.productId").value(productId),
                jsonPath("$.quantity").value(3.0)
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateNonExistentComboProduct() throws Exception {
        final Long comboId = 999L;
        final Long productId = 999L;

        when(comboProductService.updateComboProduct(eq(comboId), eq(productId), any(ComboProductUpdateDTO.class)))
                .thenReturn(Optional.empty());

        var request = patch("/combo-products/" + comboId + "/" + productId)
                .content("{\"quantity\":3.0}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isNotFound()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void removeProductFromComboSuccessfully() throws Exception {
        final Long comboId = 1L;
        final Long productId = 2L;

        when(comboProductService.removeProductFromCombo(comboId, productId)).thenReturn(true);

        var request = delete("/combo-products/" + comboId + "/" + productId);
        mockMvc.perform(request).andExpectAll(
                status().isNoContent()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void removeNonExistentProductFromCombo() throws Exception {
        final Long comboId = 999L;
        final Long productId = 999L;

        when(comboProductService.removeProductFromCombo(comboId, productId)).thenReturn(false);

        var request = delete("/combo-products/" + comboId + "/" + productId);
        mockMvc.perform(request).andExpectAll(
                status().isNotFound()
        );
    }

    @Test
    @WithMockUser
    void removeProductFromComboWithRegularUser() throws Exception {
        final Long comboId = 1L;
        final Long productId = 2L;

        var request = delete("/combo-products/" + comboId + "/" + productId);
        mockMvc.perform(request).andExpectAll(
                status().isForbidden()
        );
    }
}
package ar.uba.fi.ingsoft1.product_example.comboproduct.controller;

import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.*;
import ar.uba.fi.ingsoft1.product_example.comboproduct.service.ComboProductService;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.config.security.SecurityConfig;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = ComboProductController.class)
@Import({SecurityConfig.class, JwtService.class})
class ComboProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ComboProductService comboProductService;

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getAllComboProductsSuccessfully() throws Exception {
        var cp1 = new ComboProductDTO(1L, 1L, 2.0);
        var cp2 = new ComboProductDTO(1L, 2L, 1.0);

        when(comboProductService.getAllComboProducts()).thenReturn(List.of(cp1, cp2));

        mockMvc.perform(get("/combo-products").contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.length()").value(2),
                        jsonPath("$[0].comboId").value(1),
                        jsonPath("$[0].productId").value(1),
                        jsonPath("$[0].quantity").value(2.0),
                        jsonPath("$[1].productId").value(2)
                );
    }

    @Test
    void getAllComboProductsWithoutAuthentication() throws Exception {
        mockMvc.perform(get("/combo-products").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getProductsByComboIdSuccessfully() throws Exception {
        var cp = new ComboProductDTO(1L, 1L, 2.0);
        when(comboProductService.getProductsByComboId(1L)).thenReturn(List.of(cp));

        mockMvc.perform(get("/combo-products/combo/1").contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$[0].comboId").value(1),
                        jsonPath("$[0].productId").value(1),
                        jsonPath("$[0].quantity").value(2.0)
                );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getCombosByProductIdSuccessfully() throws Exception {
        var cp = new ComboProductDTO(1L, 1L, 2.0);
        when(comboProductService.getCombosByProductId(1L)).thenReturn(List.of(cp));

        mockMvc.perform(get("/combo-products/product/1").contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$[0].comboId").value(1),
                        jsonPath("$[0].productId").value(1),
                        jsonPath("$[0].quantity").value(2.0)
                );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void addProductToComboSuccessfully() throws Exception {
        var createDTO = new ComboProductCreateDTO(1L, 1L, 2.0);
        var resultDTO = new ComboProductDTO(1L, 1L, 2.0);

        when(comboProductService.addProductToCombo(any(ComboProductCreateDTO.class)))
                .thenReturn(Optional.of(resultDTO));

        mockMvc.perform(post("/combo-products")
                        .content(objectMapper.writeValueAsString(createDTO))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isCreated(),
                        jsonPath("$.comboId").value(1),
                        jsonPath("$.productId").value(1),
                        jsonPath("$.quantity").value(2.0)
                );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void addProductToComboFails() throws Exception {
        var createDTO = new ComboProductCreateDTO(99L, 99L, 1.0);
        when(comboProductService.addProductToCombo(any(ComboProductCreateDTO.class)))
                .thenReturn(Optional.empty());

        mockMvc.perform(post("/combo-products")
                        .content(objectMapper.writeValueAsString(createDTO))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateComboProductSuccessfully() throws Exception {
        var updateDTO = new ComboProductUpdateDTO(Optional.of(3.0));
        var resultDTO = new ComboProductDTO(1L, 1L, 3.0);

        when(comboProductService.updateComboProduct(eq(1L), eq(1L), any(ComboProductUpdateDTO.class)))
                .thenReturn(Optional.of(resultDTO));

        mockMvc.perform(patch("/combo-products/1/1")
                        .content(objectMapper.writeValueAsString(updateDTO))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.quantity").value(3.0)
                );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateComboProductNotFound() throws Exception {
        var updateDTO = new ComboProductUpdateDTO(Optional.of(3.0));
        when(comboProductService.updateComboProduct(eq(1L), eq(1L), any(ComboProductUpdateDTO.class)))
                .thenReturn(Optional.empty());

        mockMvc.perform(patch("/combo-products/1/1")
                        .content(objectMapper.writeValueAsString(updateDTO))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void removeProductFromComboSuccessfully() throws Exception {
        var resultDTO = new ComboProductDTO(1L, 1L, 2.0);
        doReturn(Optional.of(resultDTO)).when(comboProductService).removeProductFromCombo(1L, 1L);

        mockMvc.perform(delete("/combo-products/1/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void removeProductFromComboNotFound() throws Exception {
        doReturn(Optional.empty()).when(comboProductService).removeProductFromCombo(1L, 1L);

        mockMvc.perform(delete("/combo-products/1/1"))
                .andExpect(status().isNotFound());
    }

    @Test
    void actionsWithoutAuthentication() throws Exception {
        var createDTO = new ComboProductCreateDTO(1L, 1L, 2.0);
        var updateDTO = new ComboProductUpdateDTO(Optional.of(3.0));

        mockMvc.perform(get("/combo-products")).andExpect(status().isForbidden());
        mockMvc.perform(post("/combo-products")
                        .content(objectMapper.writeValueAsString(createDTO))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
        mockMvc.perform(patch("/combo-products/1/1")
                        .content(objectMapper.writeValueAsString(updateDTO))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/combo-products/1/1")).andExpect(status().isForbidden());
    }
}

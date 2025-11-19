package ar.uba.fi.ingsoft1.product_example.ingredient.controller;

import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.*;
import ar.uba.fi.ingsoft1.product_example.ingredient.service.IngredientService;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.config.security.SecurityConfig;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = IngredientRestController.class)
@Import({SecurityConfig.class, JwtService.class})
class IngredientRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private IngredientService ingredientService;

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getExistingIngredientById() throws Exception {
        var dto = new IngredientDTO(1L, "Tomato", 50);
        when(ingredientService.getIngredientById(1L)).thenReturn(Optional.of(dto));

        mockMvc.perform(get("/ingredients/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Tomato"))
                .andExpect(jsonPath("$.stock").value(50));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getAbsentIngredientById() throws Exception {
        when(ingredientService.getIngredientById(999L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/ingredients/999").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    void getIngredientWithoutAuthentication() throws Exception {
        mockMvc.perform(get("/ingredients/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getAllIngredients() throws Exception {
        var i1 = new IngredientDTO(1L, "Tomato", 50);
        var i2 = new IngredientDTO(2L, "Lettuce", 30);
        when(ingredientService.getIngredients(any(IngredientSearchDTO.class))).thenReturn(List.of(i1, i2));

        mockMvc.perform(get("/ingredients").contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$").isArray(),
                        jsonPath("$.length()").value(2),
                        jsonPath("$[0].name").value("Tomato"),
                        jsonPath("$[1].name").value("Lettuce")
                );
    }

    @Test
    void getAllIngredientsWithoutAuthentication() throws Exception {
        mockMvc.perform(get("/ingredients").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createIngredientSuccessfully() throws Exception {
        var result = new IngredientDTO(1L, "Tomato", 50);
        when(ingredientService.createIngredient(any(IngredientCreateDTO.class))).thenReturn(result);

        mockMvc.perform(post("/ingredients")
                        .content("""
                            {"name":"Tomato","stock":50}
                        """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isCreated(),
                        jsonPath("$.id").value(1),
                        jsonPath("$.name").value("Tomato"),
                        jsonPath("$.stock").value(50)
                );
    }

    @Test
    @WithMockUser
    void createIngredientWithRegularUser() throws Exception {
        mockMvc.perform(post("/ingredients")
                        .content("""
                            {"name":"Tomato","stock":50}
                        """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    void createIngredientWithoutAuthentication() throws Exception {
        mockMvc.perform(post("/ingredients")
                        .content("""
                            {"name":"Tomato","stock":50}
                        """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateIngredientSuccessfully() throws Exception {
        var updated = new IngredientDTO(1L, "Cherry Tomato", 60);
        when(ingredientService.updateIngredient(any(Long.class), any(IngredientUpdateDTO.class)))
                .thenReturn(Optional.of(updated));

        mockMvc.perform(patch("/ingredients/1")
                        .content("""
                            {"name":"Cherry Tomato","stock":60}
                        """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.id").value(1),
                        jsonPath("$.name").value("Cherry Tomato"),
                        jsonPath("$.stock").value(60)
                );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateNonExistentIngredient() throws Exception {
        when(ingredientService.updateIngredient(any(Long.class), any(IngredientUpdateDTO.class)))
                .thenReturn(Optional.empty());

        mockMvc.perform(patch("/ingredients/999")
                        .content("{\"name\":\"Cucumber\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser
    void updateIngredientWithRegularUser() throws Exception {
        mockMvc.perform(patch("/ingredients/1")
                        .content("{\"name\":\"Cucumber\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    void updateIngredientWithoutAuthentication() throws Exception {
        mockMvc.perform(patch("/ingredients/1")
                        .content("{\"name\":\"Cucumber\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteIngredientSuccessfully() throws Exception {
        var dto = new IngredientDTO(1L, "Tomato", 50);
        when(ingredientService.deleteIngredient(1L)).thenReturn(Optional.of(dto));

        mockMvc.perform(delete("/ingredients/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser
    void deleteIngredientWithRegularUser() throws Exception {
        mockMvc.perform(delete("/ingredients/1"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteIngredient_NotFound() throws Exception {
        when(ingredientService.deleteIngredient(1L)).thenReturn(Optional.empty());

        mockMvc.perform(delete("/ingredients/1"))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteIngredientWithoutAuthentication() throws Exception {
        mockMvc.perform(delete("/ingredients/1"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteNonExistentIngredient() throws Exception {
        when(ingredientService.deleteIngredient(999L)).thenReturn(Optional.empty());

        mockMvc.perform(delete("/ingredients/999"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getIngredientsPaginated() throws Exception {
        var i1 = new IngredientDTO(1L, "Tomato", 50);
        var i2 = new IngredientDTO(2L, "Lettuce", 30);
        Page<IngredientDTO> page = new PageImpl<>(List.of(i1, i2));

        when(ingredientService.getIngredientsPaginated(anyInt(), anyInt(), anyString(), anyString(), any()))
                .thenReturn(page);

        mockMvc.perform(get("/ingredients/paginable")
                        .param("page", "0")
                        .param("size", "10")
                        .param("sortBy", "name")
                        .param("sortDir", "asc")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.content").isArray(),
                        jsonPath("$.content.length()").value(2),
                        jsonPath("$.content[0].name").value("Tomato"),
                        jsonPath("$.content[1].name").value("Lettuce")
                );
    }

    @Test
    void getIngredientsPaginatedWithoutAuthentication() throws Exception {
        mockMvc.perform(get("/ingredients/paginable")
                        .param("page", "0")
                        .param("size", "10")
                        .param("sortBy", "name")
                        .param("sortDir", "asc")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }
}

package ar.uba.fi.ingsoft1.product_example.combos.controller;

import ar.uba.fi.ingsoft1.product_example.combos.DTO.*;
import ar.uba.fi.ingsoft1.product_example.combos.service.ComboService;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.*;
import ar.uba.fi.ingsoft1.product_example.combos.service.ComboService;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.config.security.SecurityConfig;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = ComboRestController.class)
@Import({SecurityConfig.class, JwtService.class})
class ComboRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    @MockitoBean
    private ComboService comboService;

    @Test
    @WithMockUser
    void getExistingComboById() throws Exception {
        var dto = new ComboDTO(
                1L, "Combo 1", "Description", "http://example.com/combo",
                250.0, List.of(), 5, List.of()
        );
        when(comboService.getComboById(1L)).thenReturn(Optional.of(dto));
        var dto = new ComboDTO(
                1L, "Combo 1", "Description", "http://example.com/combo",
                250.0, List.of(), 5, List.of()
        );
        when(comboService.getComboById(1L)).thenReturn(Optional.of(dto));

        mockMvc.perform(get("/combos/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Combo 1"))
                .andExpect(jsonPath("$.description").value("Description"))
                .andExpect(jsonPath("$.urlImage").value("http://example.com/combo"))
                .andExpect(jsonPath("$.price").value(250.0))
                .andExpect(jsonPath("$.maxStockPossible").value(5))
                .andExpect(jsonPath("$.products").isArray())
                .andExpect(jsonPath("$.products").isEmpty());
        mockMvc.perform(get("/combos/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Combo 1"))
                .andExpect(jsonPath("$.description").value("Description"))
                .andExpect(jsonPath("$.urlImage").value("http://example.com/combo"))
                .andExpect(jsonPath("$.price").value(250.0))
                .andExpect(jsonPath("$.maxStockPossible").value(5))
                .andExpect(jsonPath("$.products").isArray())
                .andExpect(jsonPath("$.products").isEmpty());
    }

    @Test
    @WithMockUser
    void getAbsentComboById() throws Exception {
        when(comboService.getComboById(1L)).thenReturn(Optional.empty());
        when(comboService.getComboById(1L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/combos/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/combos/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser
    void getAllCombos() throws Exception {
        var combo1 = new ComboDTO(1L, "Combo 1", "Desc 1", "url1", 100.0, List.of(), 10, List.of());
        var combo2 = new ComboDTO(2L, "Combo 2", "Desc 2", "url2", 200.0, List.of(), 20, List.of());
        var combo1 = new ComboDTO(1L, "Combo 1", "Desc 1", "url1", 100.0, List.of(), 10, List.of());
        var combo2 = new ComboDTO(2L, "Combo 2", "Desc 2", "url2", 200.0, List.of(), 20, List.of());
        when(comboService.getCombos(any(ComboSearchDTO.class))).thenReturn(List.of(combo1, combo2));

        mockMvc.perform(get("/combos").contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$").isArray(),
                        jsonPath("$.length()").value(2),
                        jsonPath("$[0].id").value(1),
                        jsonPath("$[0].name").value("Combo 1"),
                        jsonPath("$[1].id").value(2),
                        jsonPath("$[1].name").value("Combo 2"),
                        jsonPath("$[0].products").isEmpty(),
                        jsonPath("$[1].products").isEmpty()
                );
        mockMvc.perform(get("/combos").contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$").isArray(),
                        jsonPath("$.length()").value(2),
                        jsonPath("$[0].id").value(1),
                        jsonPath("$[0].name").value("Combo 1"),
                        jsonPath("$[1].id").value(2),
                        jsonPath("$[1].name").value("Combo 2"),
                        jsonPath("$[0].products").isEmpty(),
                        jsonPath("$[1].products").isEmpty()
                );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createComboSuccessfully() throws Exception {
        var resultCombo = new ComboDTO(
                1L, "New Combo", "Description", "http://example.com/combo",
                300.0, List.of(), 7, List.of()
        );
        when(comboService.createCombo(any(ComboCreateDTO.class))).thenReturn(resultCombo);

        mockMvc.perform(post("/combos")
                        .content("""
                    {"name":"New Combo","description":"Description","urlImage":"http://example.com/combo","price":300.0,"products":[],"categoryIds":[]}
                    """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isCreated(),
                        jsonPath("$.id").value(resultCombo.id()),
                        jsonPath("$.name").value(resultCombo.name()),
                        jsonPath("$.description").value(resultCombo.description()),
                        jsonPath("$.urlImage").value(resultCombo.urlImage()),
                        jsonPath("$.price").value(resultCombo.price()),
                        jsonPath("$.maxStockPossible").value(resultCombo.maxStockPossible())
                );
    }

    @Test
    @WithMockUser
    void createComboWithRegularUser() throws Exception {
        mockMvc.perform(post("/combos")
                        .content("""
                    {"name":"Combo","description":"Desc","urlImage":"url","price":100.0,"products":[],"categoryIds":[]}
                    """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createComboWithMalformedJson() throws Exception {
        mockMvc.perform(post("/combos")
                        .content("{")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createComboWithBadJson() throws Exception {
        mockMvc.perform(post("/combos")
                        .content("\"name\": \"test\"")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
        mockMvc.perform(post("/combos")
                        .content("""
                    {"name":"Combo","description":"Desc","urlImage":"url","price":100.0,"products":[],"categoryIds":[]}
                    """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createComboWithMalformedJson() throws Exception {
        mockMvc.perform(post("/combos")
                        .content("{")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createComboWithBadJson() throws Exception {
        mockMvc.perform(post("/combos")
                        .content("\"name\": \"test\"")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateComboSuccessfully() throws Exception {
        final long id = 1;
        var updatedCombo = new ComboDTO(
                id, "Updated Combo", "Updated Desc", "http://updated.com",
                400.0, List.of(), 8, List.of()
        );
        when(comboService.updateCombo(any(Long.class), any(ComboUpdateDTO.class)))
                .thenReturn(Optional.of(updatedCombo));
        var updatedCombo = new ComboDTO(
                id, "Updated Combo", "Updated Desc", "http://updated.com",
                400.0, List.of(), 8, List.of()
        );
        when(comboService.updateCombo(any(Long.class), any(ComboUpdateDTO.class)))
                .thenReturn(Optional.of(updatedCombo));

        mockMvc.perform(patch("/combos/" + id)
                        .content("""
                    {"name":"Updated Combo","description":"Updated Desc","urlImage":"http://updated.com","price":400.0,"products":[],"categoryIds":[]}
                    """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.id").value(id),
                        jsonPath("$.name").value("Updated Combo"),
                        jsonPath("$.description").value("Updated Desc"),
                        jsonPath("$.urlImage").value("http://updated.com"),
                        jsonPath("$.price").value(400.0),
                        jsonPath("$.maxStockPossible").value(8),
                        jsonPath("$.products").isEmpty()
                );
        mockMvc.perform(patch("/combos/" + id)
                        .content("""
                    {"name":"Updated Combo","description":"Updated Desc","urlImage":"http://updated.com","price":400.0,"products":[],"categoryIds":[]}
                    """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.id").value(id),
                        jsonPath("$.name").value("Updated Combo"),
                        jsonPath("$.description").value("Updated Desc"),
                        jsonPath("$.urlImage").value("http://updated.com"),
                        jsonPath("$.price").value(400.0),
                        jsonPath("$.maxStockPossible").value(8),
                        jsonPath("$.products").isEmpty()
                );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateNonExistentCombo() throws Exception {
        when(comboService.updateCombo(any(Long.class), any(ComboUpdateDTO.class))).thenReturn(Optional.empty());

        mockMvc.perform(patch("/combos/999")
                        .content("{\"name\":\"Updated Combo\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser
    void updateComboWithRegularUser() throws Exception {
        mockMvc.perform(patch("/combos/1")
                        .content("{\"name\":\"Updated Combo\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
        mockMvc.perform(patch("/combos/999")
                        .content("{\"name\":\"Updated Combo\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser
    void updateComboWithRegularUser() throws Exception {
        mockMvc.perform(patch("/combos/1")
                        .content("{\"name\":\"Updated Combo\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteComboNotFound() throws Exception {
        when(comboService.deleteCombo(999L)).thenReturn(Optional.empty());

        mockMvc.perform(delete("/combos/999"))
                .andExpect(status().isNotFound());
    void deleteComboNotFound() throws Exception {
        when(comboService.deleteCombo(999L)).thenReturn(Optional.empty());

        mockMvc.perform(delete("/combos/999"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser
    void deleteComboWithRegularUser() throws Exception {
        mockMvc.perform(delete("/combos/1"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser
    void getCombosWithNameFilter() throws Exception {
        var combo1 = new ComboDTO(1L, "Summer Combo", "Desc 1", "url1", 100.0, List.of(), 5, List.of());
        var combo2 = new ComboDTO(2L, "Winter Combo", "Desc 2", "url2", 200.0, List.of(), 3, List.of());
        when(comboService.getCombos(any(ComboSearchDTO.class))).thenReturn(List.of(combo1, combo2));

        mockMvc.perform(get("/combos")
                        .param("name", "Combo")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.length()").value(2),
                        jsonPath("$[0].name").value("Summer Combo"),
                        jsonPath("$[1].name").value("Winter Combo"),
                        jsonPath("$[0].maxStockPossible").value(5),
                        jsonPath("$[1].maxStockPossible").value(3)
                );
    }

    @Test
    void getComboWithoutAuthentication() throws Exception {
        when(comboService.getComboById(1L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/combos/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    void createComboWithoutAuthentication() throws Exception {
        mockMvc.perform(post("/combos")
                        .content("""
                    {"name":"Combo","description":"Desc","urlImage":"url","price":100.0,"products":[],"categoryIds":[]}
                    """)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser
    void getCombosPaginated() throws Exception {
        var combo1 = new ComboDTO(1L, "Combo 1", "Description 1", "url1", 100.0, List.of(), 10, List.of());
        var combo2 = new ComboDTO(2L, "Combo 2", "Description 2", "url2", 200.0, List.of(), 20, List.of());
        var combo1 = new ComboDTO(1L, "Combo 1", "Description 1", "url1", 100.0, List.of(), 10, List.of());
        var combo2 = new ComboDTO(2L, "Combo 2", "Description 2", "url2", 200.0, List.of(), 20, List.of());
        Page<ComboDTO> page = new PageImpl<>(List.of(combo1, combo2));

        when(comboService.getCombosPaginated(anyInt(), anyInt(), anyString(), anyString(), any(), any()))
                .thenReturn(page);
        when(comboService.getCombosPaginated(anyInt(), anyInt(), anyString(), anyString(), any(), any()))
                .thenReturn(page);

        var request = get("/combos/pageable")
                .param("page", "0")
                .param("size", "10")
                .param("sortBy", "name")
                .param("sortDir", "asc")
                .contentType(MediaType.APPLICATION_JSON);

        mockMvc.perform(request)
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.content").isArray(),
                        jsonPath("$.content.length()").value(2),
                        jsonPath("$.content[0].id").value(1),
                        jsonPath("$.content[0].name").value("Combo 1"),
                        jsonPath("$.content[1].id").value(2),
                        jsonPath("$.content[1].name").value("Combo 2")
                );
        mockMvc.perform(request)
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.content").isArray(),
                        jsonPath("$.content.length()").value(2),
                        jsonPath("$.content[0].id").value(1),
                        jsonPath("$.content[0].name").value("Combo 1"),
                        jsonPath("$.content[1].id").value(2),
                        jsonPath("$.content[1].name").value("Combo 2")
                );
    }
}

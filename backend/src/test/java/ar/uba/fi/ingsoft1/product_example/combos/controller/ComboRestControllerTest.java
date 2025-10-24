package ar.uba.fi.ingsoft1.product_example.combos.controller;

import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.config.security.SecurityConfig;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboCreateDTO;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboDTO;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboSearchDTO;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.combos.service.ComboService;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

@WebMvcTest(controllers = ComboRestController.class)
@Import({SecurityConfig.class, JwtService.class})
class ComboRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ComboService comboService;

    @Test
    @WithMockUser
    void getExistingComboById() throws Exception {
        final long id = 1;
        final String name = "Combo Familiar";
        final String description = "Combo para toda la familia";
        final String urlImage = "http://example.com/combo";
        final double price = 100.0;

        var dto = new ComboDTO(id, name, description, urlImage, price, List.of(), 10);
        when(comboService.getComboById(id)).thenReturn(Optional.of(dto));

        var request = get("/combos/" + id)
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$.id").value(id),
                jsonPath("$.name").value(name),
                jsonPath("$.description").value(description),
                jsonPath("$.urlImage").value(urlImage),
                jsonPath("$.price").value(price),
                jsonPath("$.products").isEmpty()
        );
    }

    @Test
    @WithMockUser
    void getAbsentComboById() throws Exception {
        final long id = 1;
        when(comboService.getComboById(id)).thenReturn(Optional.empty());

        var request = get("/combos/" + id)
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isNotFound()
        );
    }

    @Test
    @WithMockUser
    void getAllCombos() throws Exception {
        var combo1 = new ComboDTO(1L, "Combo 1", "Description 1", "url1", 100.0, List.of(), 10);
        var combo2 = new ComboDTO(2L, "Combo 2", "Description 2", "url2", 200.0, List.of(), 20);

        when(comboService.getCombos(any(ComboSearchDTO.class))).thenReturn(List.of(combo1, combo2));

        var request = get("/combos")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$").isArray(),
                jsonPath("$.length()").value(2),
                jsonPath("$[0].id").value(1),
                jsonPath("$[0].name").value("Combo 1"),
                jsonPath("$[1].id").value(2),
                jsonPath("$[1].name").value("Combo 2")
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createComboSuccessfully() throws Exception {
        var resultCombo = new ComboDTO(1L, "Combo Nuevo", "Description", "http://example.com/combo", 100.0, List.of(), 10);
        when(comboService.createCombo(any(ComboCreateDTO.class))).thenReturn(resultCombo);

        var request = post("/combos")
                .content("{\"name\":\"Combo Nuevo\",\"description\":\"Description\",\"urlImage\":\"http://example.com/combo\",\"price\":100.0}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isCreated(),
                jsonPath("$.id").value(resultCombo.id()),
                jsonPath("$.name").value(resultCombo.name()),
                jsonPath("$.description").value(resultCombo.description()),
                jsonPath("$.urlImage").value(resultCombo.urlImage()),
                jsonPath("$.price").value(resultCombo.price())
        );
    }

    @Test
    @WithMockUser
    void createComboWithRegularUser() throws Exception {
        var request = post("/combos")
                .content("{\"name\":\"Combo Test\",\"description\":\"Description\",\"urlImage\":\"http://example.com/combo\",\"price\":100.0}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isForbidden()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateComboSuccessfully() throws Exception {
        final long id = 1;
        var updatedCombo = new ComboDTO(id, "Updated Combo", "Updated Description", "http://updated.com", 150.0, List.of(), 15);
        when(comboService.updateCombo(any(Long.class), any(ComboUpdateDTO.class))).thenReturn(Optional.of(updatedCombo));

        var request = patch("/combos/" + id)
                .content("{\"name\":\"Updated Combo\",\"description\":\"Updated Description\",\"urlImage\":\"http://updated.com\",\"price\":150.0}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isOk(),
                jsonPath("$.id").value(id),
                jsonPath("$.name").value("Updated Combo"),
                jsonPath("$.description").value("Updated Description"),
                jsonPath("$.urlImage").value("http://updated.com"),
                jsonPath("$.price").value(150.0)
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateNonExistentCombo() throws Exception {
        final long id = 999;
        when(comboService.updateCombo(any(Long.class), any(ComboUpdateDTO.class))).thenReturn(Optional.empty());

        var request = patch("/combos/" + id)
                .content("{\"name\":\"Updated Name\"}")
                .contentType(MediaType.APPLICATION_JSON);
        mockMvc.perform(request).andExpectAll(
                status().isNotFound()
        );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteComboSuccessfully() throws Exception {
        final long id = 1;
        doNothing().when(comboService).deleteCombo(id);

        var request = delete("/combos/" + id);
        mockMvc.perform(request).andExpectAll(
                status().isNoContent()
        );
    }

    @Test
    @WithMockUser
    void deleteComboWithRegularUser() throws Exception {
        final long id = 1;
        var request = delete("/combos/" + id);
        mockMvc.perform(request).andExpectAll(
                status().isForbidden()
        );
    }

    @Test
    @WithMockUser
    void getCombosPaginated() throws Exception {
        var combo1 = new ComboDTO(1L, "Combo 1", "Description 1", "url1", 100.0, List.of(), 10);
        var combo2 = new ComboDTO(2L, "Combo 2", "Description 2", "url2", 200.0, List.of(), 20);
        Page<ComboDTO> page = new PageImpl<>(List.of(combo1, combo2));

        when(comboService.getCombosPaginated(anyInt(), anyInt(), anyString(), anyString(), any())).thenReturn(page);

        var request = get("/combos/pageable")
                .param("page", "0")
                .param("size", "10")
                .param("sortBy", "name")
                .param("sortDir", "asc")
                .contentType(MediaType.APPLICATION_JSON);

        mockMvc.perform(request).andExpectAll(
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
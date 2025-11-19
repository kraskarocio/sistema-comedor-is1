package ar.uba.fi.ingsoft1.product_example.category.controller;

import ar.uba.fi.ingsoft1.product_example.category.DTO.*;
import ar.uba.fi.ingsoft1.product_example.category.service.CategoryService;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.config.security.SecurityConfig;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@Import({SecurityConfig.class, JwtService.class})
class CategoryRestControllerTest {

    @Mock
    private CategoryService categoryService;


    @InjectMocks
    private CategoryRestController categoryRestController;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setup() {
        MockitoAnnotations.openMocks(this);
        mockMvc = MockMvcBuilders.standaloneSetup(categoryRestController).build();
				objectMapper = new ObjectMapper();
				objectMapper.registerModule(new com.fasterxml.jackson.datatype.jdk8.Jdk8Module());
    }

    @Test
    void getCategoriesSuccessfully() throws Exception {
        var c1 = new CategoryDTO(1L, "Drinks");
        var c2 = new CategoryDTO(2L, "Snacks");
        var filter = new CategorySearchDTO(Optional.empty());
        when(categoryService.getCategories(filter)).thenReturn(List.of(c1, c2));

        mockMvc.perform(get("/category").contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.length()").value(2),
                        jsonPath("$[0].id").value(1),
                        jsonPath("$[0].name").value("Drinks"),
                        jsonPath("$[1].id").value(2)
                );
    }

    @Test
    void getCategoriesPaginatedSuccessfully() throws Exception {
        var c1 = new CategoryDTO(1L, "Drinks");
        var pageable = PageRequest.of(0, 10);
        var page = new PageImpl<>(List.of(c1), pageable, 1);
        when(categoryService.getCategoriesPaginated(0, 10, "name", "asc", Optional.empty()))
                .thenReturn(page);

        mockMvc.perform(get("/category/pageable")
                        .param("page", "0")
                        .param("size", "10")
                        .param("sortBy", "name")
                        .param("sortDir", "asc")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.content[0].id").value(1),
                        jsonPath("$.content[0].name").value("Drinks")
                );
    }

		@Test
		void getCategoryByIdSuccessfully() throws Exception {
				var c = new CategoryDTO(1L, "Drinks");
				when(categoryService.getCategoryById(1L)).thenReturn(Optional.of(c));

				mockMvc.perform(get("/category/1").contentType(MediaType.APPLICATION_JSON))
								.andExpect(status().isOk())
								.andExpect(content().json(objectMapper.writeValueAsString(c)));
		}

    @Test
    void getCategoryByIdNotFound() throws Exception {
        when(categoryService.getCategoryById(1L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/category/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createCategorySuccessfully() throws Exception {
        var resultDTO = new CategoryDTO(1L, "Dairy");
        when(categoryService.createCategory(any(CategoryCreateDTO.class))).thenReturn(resultDTO);

        mockMvc.perform(post("/category")
                        .content("{\"name\":\"Dairy\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isCreated(),
                        jsonPath("$.id").value(1),
                        jsonPath("$.name").value("Dairy")
                );
    }

    @Test
    void createCategoryWithoutAdminRole() throws Exception {
        mockMvc.perform(post("/category")
                        .content("{\"name\":\"Dairy\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateCategorySuccessfully() throws Exception {
        var resultDTO = new CategoryDTO(1L, "Snacks");
        when(categoryService.updateCategory(eq(1L), any(CategoryUpdateDTO.class)))
                .thenReturn(Optional.of(resultDTO));

        mockMvc.perform(patch("/category/1")
                        .content("{\"name\":\"Snacks\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpectAll(
                        status().isOk(),
                        jsonPath("$.name").value("Snacks")
                );
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateCategoryNotFound() throws Exception {
        when(categoryService.updateCategory(eq(1L), any(CategoryUpdateDTO.class)))
                .thenReturn(Optional.empty());

        mockMvc.perform(patch("/category/1")
                        .content("{\"name\":\"Snacks\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    void updateCategoryWithoutAdminRole() throws Exception {
        mockMvc.perform(patch("/category/1")
                        .content("{\"name\":\"Snacks\"}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteCategorySuccessfully() throws Exception {
        when(categoryService.deleteCategory(1L)).thenReturn(Optional.of(new CategoryDTO(1L, "Drinks")));

        mockMvc.perform(delete("/category/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteCategoryNotFound() throws Exception {
        when(categoryService.deleteCategory(1L)).thenReturn(Optional.empty());

        mockMvc.perform(delete("/category/1"))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteCategoryWithoutAdminRole() throws Exception {
        mockMvc.perform(delete("/category/1")).andExpect(status().isForbidden());
    }
}

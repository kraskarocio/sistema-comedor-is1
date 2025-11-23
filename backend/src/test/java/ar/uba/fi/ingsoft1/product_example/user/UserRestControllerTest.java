package ar.uba.fi.ingsoft1.product_example.user;

import ar.uba.fi.ingsoft1.product_example.common.exception.ItemNotFoundException;
import ar.uba.fi.ingsoft1.product_example.fixtures.UserDTOFixture;
import ar.uba.fi.ingsoft1.product_example.fixtures.UserFixture;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserCreateDTO;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserDTO;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserUpdateDTO;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import ar.uba.fi.ingsoft1.product_example.config.security.SecurityConfig;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;

@WebMvcTest(UserRestController.class)
@Import({SecurityConfig.class, JwtService.class})
class UserRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper mapper;

    @MockitoBean
    private UserService userService;

    @Test
    void signUp_success() throws Exception {
        UserCreateDTO dto = UserDTOFixture.userCreateDTO("juan", "ROLE_USER");
        TokenDTO token = new TokenDTO("ACCESS", "REFRESH");

        when(userService.createUser(any(UserCreateDTO.class)))
                .thenReturn(Optional.of(token));

        mockMvc.perform(post("/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accessToken").value("ACCESS"));
    }

    @Test
    void signUp_conflict() throws Exception {
        UserCreateDTO dto = UserDTOFixture.userCreateDTO("juan", "ROLE_USER");

        when(userService.createUser(any(UserCreateDTO.class)))
                .thenReturn(Optional.empty());

        mockMvc.perform(post("/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(dto)))
                .andExpect(status().isConflict());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getEmployees_success() throws Exception {
        var user = UserFixture.employeeEntity(1L, "emp1");
        UserDTO dto = UserDTOFixture.userDTO(user);

        when(userService.getEmployees())
                .thenReturn(Collections.singletonList(dto));

        mockMvc.perform(get("/users/employees"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1L));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void getEmployeesPaginated_success() throws Exception {
        var user = UserFixture.employeeEntity(1L, "emp1");
        UserDTO dto = UserDTOFixture.userDTO(user);

        when(userService.getEmployeesPaginated(0, 10, "asc"))
                .thenReturn(new PageImpl<>(Collections.singletonList(dto)));

        mockMvc.perform(get("/users/employees/paginable"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(1L));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void createEmployee_success() throws Exception {
        UserCreateDTO dtoIn = UserDTOFixture.userCreateDTO("emp1", "ROLE_EMPLOYEE");

        var user = UserFixture.employeeEntity(5L, "emp1");
        UserDTO dtoOut = UserDTOFixture.userDTO(user);

        when(userService.createEmployee(any(UserCreateDTO.class)))
                .thenReturn(dtoOut);

        mockMvc.perform(post("/users/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(dtoIn)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(5L));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateEmployee_success() throws Exception {
        UserUpdateDTO update = UserDTOFixture.updateEmpty();

        var user = UserFixture.employeeEntity(10L, "emp10");
        UserDTO dto = UserDTOFixture.userDTO(user);

        when(userService.updateEmployee(eq(10L), any(UserUpdateDTO.class)))
                .thenReturn(Optional.of(dto));

        mockMvc.perform(patch("/users/employees/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(update)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(10L));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void updateEmployee_notFound() throws Exception {
        UserUpdateDTO update = UserDTOFixture.updateEmpty();

        when(userService.updateEmployee(eq(10L), any(UserUpdateDTO.class)))
                .thenReturn(Optional.empty());

        mockMvc.perform(patch("/users/employees/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(update)))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteEmployee_success() throws Exception {
        doNothing().when(userService).deleteEmployee(20L);

        mockMvc.perform(delete("/users/employees/20"))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void deleteEmployee_notFound() throws Exception {
        doThrow(new ItemNotFoundException("not found", 20L))
                .when(userService).deleteEmployee(20L);

        mockMvc.perform(delete("/users/employees/20"))
                .andExpect(status().isNotFound());
    }
}

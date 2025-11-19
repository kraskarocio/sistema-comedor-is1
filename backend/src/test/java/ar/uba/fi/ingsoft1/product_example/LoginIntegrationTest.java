package ar.uba.fi.ingsoft1.product_example;

import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(classes = ProductExampleApplication.class)
@AutoConfigureMockMvc
@Transactional
@TestPropertySource(locations = "classpath:application-test.properties")
public class LoginIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    public void setup() {
        userRepository.deleteAll();

        String hashedPassword = passwordEncoder.encode("Password123");
        User user = new User(
                "testuser",
                "test@fi.uba.ar",
                hashedPassword,
                "ROLE_USER",
                "Test",
                "User",
                30,
                "M",
                "123 Main St",
                null
        );

        userRepository.save(user);
    }

    @Test
    public void loginFailsWithInvalidEmailFormat() throws Exception {
        String json = "{\"email\":\"testfiuba.ar\",\"password\":\"Password123\"}";
        mockMvc.perform(post("/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void loginFailsWithInvalidPasswordFormat() throws Exception {
        String json = "{\"email\":\"test@fi.uba.ar\",\"password\":\"pass\"}";
        mockMvc.perform(post("/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void loginFailsWithNonRegisteredUser() throws Exception {
        String json = "{\"email\":\"noexiste@fi.uba.ar\",\"password\":\"Password123\"}";
        mockMvc.perform(post("/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isUnauthorized());
    }

    @Test
    public void loginFailsWithIncorrectPassword() throws Exception {
        String json = "{\"email\":\"test@fi.uba.ar\",\"password\":\"WrongPass123\"}";
        mockMvc.perform(post("/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isUnauthorized());
    }

    @Test
    public void loginSucceedsWithValidCredentials() throws Exception {
        String json = "{\"email\":\"test@fi.uba.ar\",\"password\":\"Password123\"}";
        mockMvc.perform(post("/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.refreshToken").isNotEmpty());
    }
}

package ar.uba.fi.ingsoft1.product_example.user.password_reset;

import ar.uba.fi.ingsoft1.product_example.common.EmailService.EmailService;
import ar.uba.fi.ingsoft1.product_example.common.EmailService.emails.ResetPasswordEmailContent;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import ar.uba.fi.ingsoft1.product_example.user.UserService;
import ar.uba.fi.ingsoft1.product_example.user.password_reset.dto.PasswordResetRequestDTO;
import ar.uba.fi.ingsoft1.product_example.user.password_reset.dto.PasswordResetSubmitDTO;

import com.fasterxml.jackson.databind.ObjectMapper;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import ar.uba.fi.ingsoft1.product_example.config.security.SecurityConfig;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;

@WebMvcTest(controllers = PasswordResetController.class)
@Import({SecurityConfig.class, JwtService.class})
class PasswordResetControllerMockMvcTest {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    ObjectMapper objectMapper;

    @MockitoBean
    UserRepository userRepository;

    @MockitoBean
    PasswordResetService passwordResetService;

    @MockitoBean
    EmailService emailService;

    @MockitoBean
    UserService userService;

    @Test
    void requestReset_invalidEmail_returns400() throws Exception {
        PasswordResetRequestDTO dto = new PasswordResetRequestDTO("bad");

        mockMvc.perform(post("/password-reset/request")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void requestReset_userNotFound_returns404() throws Exception {
        PasswordResetRequestDTO dto = new PasswordResetRequestDTO("test@example.com");

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.empty());

        mockMvc.perform(post("/password-reset/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isNotFound());
    }

    @Test
    void requestReset_validEmail_sendsEmailAndReturns200() throws Exception {
        PasswordResetRequestDTO dto = new PasswordResetRequestDTO("user@example.com");

        User user = new User();
        when(userRepository.findByEmail(dto.email())).thenReturn(Optional.of(user));

				PasswordResetToken token =
								new PasswordResetToken("TOKEN123", user, Instant.now().plusSeconds(3600));

        when(passwordResetService.createFor(user)).thenReturn(token);

        mockMvc.perform(post("/password-reset/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk());

        verify(emailService, times(1)).sendEmail(any(ResetPasswordEmailContent.class));
    }

    @Test
    void submitNewPassword_invalidToken_returns401() throws Exception {
        PasswordResetSubmitDTO dto = new PasswordResetSubmitDTO("INVALID", "newP4ss");

        when(passwordResetService.validate("INVALID")).thenReturn(Optional.empty());

        mockMvc.perform(post("/password-reset/submit")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isUnauthorized());
    }

		@Test
		void submitNewPassword_validToken_changesPasswordAndReturns200() throws Exception {
				User user = new User();

				PasswordResetToken token =
								new PasswordResetToken("VALIDTOKEN", user, Instant.now().plusSeconds(3600));

				PasswordResetSubmitDTO dto = new PasswordResetSubmitDTO("VALIDTOKEN", "newP4ss");

				when(passwordResetService.validate(dto.token())).thenReturn(Optional.of(token));

				mockMvc.perform(post("/password-reset/submit")
												.contentType(MediaType.APPLICATION_JSON)
												.content(objectMapper.writeValueAsString(dto)))
								.andExpect(status().isOk());

				verify(userService, times(1)).changePassword(user, "newP4ss");
				verify(passwordResetService, times(1)).markUsed(token);
		}

    @Test
    void passwordResetController_exists() {
        assertTrue(PasswordResetController.class.getName().contains("PasswordResetController"));
    }
}

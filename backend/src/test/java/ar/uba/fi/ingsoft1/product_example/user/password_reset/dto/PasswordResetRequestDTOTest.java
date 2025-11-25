package ar.uba.fi.ingsoft1.product_example.user.password_reset.dto;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PasswordResetRequestDTOTest {

    @Test
    void passwordResetRequestDTO_CanBeCreated() {
        PasswordResetRequestDTO dto = new PasswordResetRequestDTO("juan@example.com");
        assertNotNull(dto);
        assertEquals("juan@example.com", dto.email());
    }

    @Test
    void passwordResetRequestDTO_WithDifferentEmails() {
        PasswordResetRequestDTO dto1 = new PasswordResetRequestDTO("juan@example.com");
        PasswordResetRequestDTO dto2 = new PasswordResetRequestDTO("maria@example.com");

        assertEquals("juan@example.com", dto1.email());
        assertEquals("maria@example.com", dto2.email());
        assertNotEquals(dto1.email(), dto2.email());
    }

    @Test
    void passwordResetRequestDTO_NullEmail() {
        PasswordResetRequestDTO dto = new PasswordResetRequestDTO(null);
        assertNull(dto.email());
    }

    @Test
    void passwordResetRequestDTO_EmptyEmail() {
        PasswordResetRequestDTO dto = new PasswordResetRequestDTO("");
        assertEquals("", dto.email());
    }
}

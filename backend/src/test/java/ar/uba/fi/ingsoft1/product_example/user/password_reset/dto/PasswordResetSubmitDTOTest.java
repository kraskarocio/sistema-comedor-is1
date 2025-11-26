package ar.uba.fi.ingsoft1.product_example.user.password_reset.dto;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PasswordResetSubmitDTOTest {

    @Test
    void passwordResetSubmitDTO_CanBeCreated() {
        PasswordResetSubmitDTO dto = new PasswordResetSubmitDTO("token-123", "newPassword");
        assertNotNull(dto);
        assertEquals("token-123", dto.token());
        assertEquals("newPassword", dto.newPassword());
    }

    @Test
    void passwordResetSubmitDTO_WithDifferentTokensAndPasswords() {
        PasswordResetSubmitDTO dto1 = new PasswordResetSubmitDTO("token-1", "pass1");
        PasswordResetSubmitDTO dto2 = new PasswordResetSubmitDTO("token-2", "pass2");

        assertEquals("token-1", dto1.token());
        assertEquals("pass1", dto1.newPassword());
        assertEquals("token-2", dto2.token());
        assertEquals("pass2", dto2.newPassword());
    }

    @Test
    void passwordResetSubmitDTO_NullValues() {
        PasswordResetSubmitDTO dto = new PasswordResetSubmitDTO(null, null);
        assertNull(dto.token());
        assertNull(dto.newPassword());
    }

    @Test
    void passwordResetSubmitDTO_EmptyValues() {
        PasswordResetSubmitDTO dto = new PasswordResetSubmitDTO("", "");
        assertEquals("", dto.token());
        assertEquals("", dto.newPassword());
    }
}

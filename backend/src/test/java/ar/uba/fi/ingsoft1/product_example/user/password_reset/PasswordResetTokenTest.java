package ar.uba.fi.ingsoft1.product_example.user.password_reset;

import ar.uba.fi.ingsoft1.product_example.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

class PasswordResetTokenTest {

    private PasswordResetToken token;
    private User user;

    @BeforeEach
    void setup() {
        user = new User();
        user.setId(1L);
        user.setUsername("juan");
        user.setEmail("juan@example.com");

        token = new PasswordResetToken("test-token-123", user, Instant.now().plusSeconds(3600));
    }

    @Test
    void createToken_WithValidUser() {
        assertNotNull(token);
        assertEquals(user, token.user());
        assertEquals("test-token-123", token.value());
    }

    @Test
    void user_ReturnsCorrectUser() {
        assertEquals(user, token.user());
        assertEquals(1L, token.user().getId());
    }

    @Test
    void value_ReturnsCorrectToken() {
        assertEquals("test-token-123", token.value());
    }

    @Test
    void isValid_WhenNotUsedAndNotExpired() {
        assertTrue(token.isValid());
    }

    @Test
    void multipleTokensForDifferentUsers() {
        User user2 = new User();
        user2.setId(2L);
        user2.setUsername("maria");

        PasswordResetToken token1 = new PasswordResetToken("token-abc", user, Instant.now().plusSeconds(3600));
        PasswordResetToken token2 = new PasswordResetToken("token-xyz", user2, Instant.now().plusSeconds(3600));

        assertNotEquals(token1.value(), token2.value());
        assertEquals(user.getId(), token1.user().getId());
        assertEquals(user2.getId(), token2.user().getId());
    }

    @Test
    void markUsed_InvalidatesToken() {
        token.markUsed();
        assertFalse(token.isValid());
    }

    @Test
    void noArgsConstructor() {
        PasswordResetToken newToken = new PasswordResetToken();
        assertNotNull(newToken);
    }
}

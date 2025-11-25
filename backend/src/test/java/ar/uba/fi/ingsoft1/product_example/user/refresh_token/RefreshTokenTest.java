package ar.uba.fi.ingsoft1.product_example.user.refresh_token;

import ar.uba.fi.ingsoft1.product_example.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

class RefreshTokenTest {

    private RefreshToken refreshToken;
    private User user;

    @BeforeEach
    void setup() {
        user = new User();
        user.setId(1L);
        user.setUsername("juan");

        Instant expiresAt = Instant.now().plusSeconds(3600);
        refreshToken = new RefreshToken("test-refresh-token", user, expiresAt);
    }

    @Test
    void refreshToken_CanBeCreated() {
        assertNotNull(refreshToken);
        assertEquals(user, refreshToken.user());
        assertEquals("test-refresh-token", refreshToken.value());
    }

    @Test
    void refreshToken_User() {
        User newUser = new User();
        newUser.setId(2L);
        newUser.setUsername("maria");

        RefreshToken newToken = new RefreshToken("new-token", newUser, Instant.now().plusSeconds(3600));
        assertEquals(newUser, newToken.user());
        assertEquals(2L, newToken.user().getId());
    }

    @Test
    void refreshToken_Value() {
        RefreshToken token = new RefreshToken("my-value", user, Instant.now().plusSeconds(3600));
        assertEquals("my-value", token.value());
    }

    @Test
    void multipleRefreshTokensForDifferentUsers() {
        User user2 = new User();
        user2.setId(2L);

        RefreshToken token1 = new RefreshToken("token-1", user, Instant.now().plusSeconds(3600));
        RefreshToken token2 = new RefreshToken("token-2", user2, Instant.now().plusSeconds(3600));

        assertNotEquals(token1.value(), token2.value());
        assertEquals(user.getId(), token1.user().getId());
        assertEquals(user2.getId(), token2.user().getId());
    }

    @Test
    void isValid_WhenNotExpired() {
        Instant futureTime = Instant.now().plusSeconds(3600);
        RefreshToken token = new RefreshToken("token", user, futureTime);
        assertTrue(token.isValid());
    }

    @Test
    void refreshToken_NoArgsConstructor() {
        RefreshToken token = new RefreshToken();
        assertNotNull(token);
    }
}

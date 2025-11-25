package ar.uba.fi.ingsoft1.product_example.user.refresh_token;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import ar.uba.fi.ingsoft1.product_example.user.User;

@ExtendWith(MockitoExtension.class)
class RefreshTokenServiceTest {

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    @InjectMocks
    private RefreshTokenService refreshTokenService;

    private User testUser;

    @BeforeEach
    void setUp() {
        // Manually initialize the service with constructor injection since @Value doesn't work with mocks
        refreshTokenService = new RefreshTokenService(3600000L, 32, refreshTokenRepository);
        
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
    }

    @Test
    void testCreateFor() {
        when(refreshTokenRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        RefreshToken token = refreshTokenService.createFor(testUser);

        assertNotNull(token);
        assertNotNull(token.value());
        assertEquals(testUser, token.user());
        verify(refreshTokenRepository, times(1)).save(any());
    }

    @Test
    void testCreateForTokenIsValid() {
        when(refreshTokenRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        RefreshToken token = refreshTokenService.createFor(testUser);

        assertTrue(token.isValid(), "Newly created token should be valid");
    }

    @Test
    void testFindByValueExists() {
        RefreshToken token = new RefreshToken(
                "test-token-value",
                testUser,
                Instant.now().plus(1, ChronoUnit.HOURS)
        );
        when(refreshTokenRepository.findById("test-token-value")).thenReturn(Optional.of(token));

        Optional<RefreshToken> result = refreshTokenService.findByValue("test-token-value");

        assertTrue(result.isPresent());
        verify(refreshTokenRepository, times(1)).delete(token);
    }

    @Test
    void testFindByValueNotExists() {
        when(refreshTokenRepository.findById("non-existent")).thenReturn(Optional.empty());

        Optional<RefreshToken> result = refreshTokenService.findByValue("non-existent");

        assertFalse(result.isPresent());
    }

    @Test
    void testFindByValueInvalid() {
        RefreshToken expiredToken = new RefreshToken(
                "expired-token",
                testUser,
                Instant.now().minus(1, ChronoUnit.HOURS)
        );
        when(refreshTokenRepository.findById("expired-token")).thenReturn(Optional.of(expiredToken));

        Optional<RefreshToken> result = refreshTokenService.findByValue("expired-token");

        assertFalse(result.isPresent(), "Expired token should not be returned");
    }

    @Test
    void testGetRandomStringLength() {
        String randomString = refreshTokenService.getRandomString();
        assertNotNull(randomString);
        assertFalse(randomString.isEmpty());
    }

    @Test
    void testGetRandomStringDifferentEachTime() {
        String first = refreshTokenService.getRandomString();
        String second = refreshTokenService.getRandomString();

        assertNotEquals(first, second, "Random strings should be different");
    }

    @Test
    void testGetExpirationFor() {
        Instant reference = Instant.now();
        Instant expiration = refreshTokenService.getExpirationFor(reference);

        assertTrue(expiration.isAfter(reference), "Expiration should be after reference");
        long diffMillis = ChronoUnit.MILLIS.between(reference, expiration);
        assertEquals(3600000L, diffMillis, "Expiration should be 3600000 ms after reference");
    }

    @Test
    void testCreateTokenValueNotNull() {
        when(refreshTokenRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        RefreshToken token = refreshTokenService.createFor(testUser);

        assertNotNull(token.value());
        assertTrue(token.value().length() > 0);
    }

    @Test
    void testRefreshTokenServiceInstantiated() {
        assertNotNull(refreshTokenService);
    }

    @Test
    void testFindByValueDeletesToken() {
        RefreshToken token = new RefreshToken(
                "token-to-delete",
                testUser,
                Instant.now().plus(1, ChronoUnit.HOURS)
        );
        when(refreshTokenRepository.findById("token-to-delete")).thenReturn(Optional.of(token));

        refreshTokenService.findByValue("token-to-delete");

        verify(refreshTokenRepository, times(1)).delete(token);
    }
}


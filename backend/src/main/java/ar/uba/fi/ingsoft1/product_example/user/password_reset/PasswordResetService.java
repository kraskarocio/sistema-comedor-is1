package ar.uba.fi.ingsoft1.product_example.user.password_reset;

import ar.uba.fi.ingsoft1.product_example.user.User;
import jakarta.transaction.Transactional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigInteger;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

@Service
@Transactional
public class PasswordResetService {

    private final Long expiration;
    private final Integer byteSize;
    private final PasswordResetTokenRepository repository;

    public PasswordResetService(
            @Value("${password.reset.expiration}") Long expiration,
            @Value("${password.reset.bytes}") Integer byteSize,
            PasswordResetTokenRepository repository
    ) {
        this.expiration = expiration;
        this.byteSize = byteSize;
        this.repository = repository;
    }

    public PasswordResetToken createFor(User user) {
        String value = randomString();
        PasswordResetToken token =
                new PasswordResetToken(value, user, expiresAt(Instant.now()));
        repository.save(token);
        return token;
    }

    public Optional<PasswordResetToken> validate(String tokenValue) {
        return repository.findById(tokenValue)
                .filter(PasswordResetToken::isValid);
    }

    public void markUsed(PasswordResetToken token) {
        token.markUsed();
        repository.save(token);
    }

    private String randomString() {
        SecureRandom random = new SecureRandom();
        byte[] bytes = new byte[this.byteSize];
        random.nextBytes(bytes);
        return new BigInteger(1, bytes).toString(32);
    }

    private Instant expiresAt(Instant reference) {
        return reference.plus(expiration, ChronoUnit.MILLIS);
    }
}

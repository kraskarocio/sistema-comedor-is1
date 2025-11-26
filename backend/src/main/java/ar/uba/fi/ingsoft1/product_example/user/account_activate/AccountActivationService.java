package ar.uba.fi.ingsoft1.product_example.user.account_activate;

import ar.uba.fi.ingsoft1.product_example.user.User;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import java.math.BigInteger;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

@Service
@Transactional
public class AccountActivationService {

    private final Long expiration;
    private final Integer byteSize;
    private final AccountActivationTokenRepository repository;
    private final UserRepository userRepository;

    public AccountActivationService(
            @Value("${activation.expiration}") Long expiration,
            @Value("${activation.bytes}") Integer byteSize,
            AccountActivationTokenRepository repository,
            UserRepository userRepository
    ) {
        this.expiration = expiration;
        this.byteSize = byteSize;
        this.repository = repository;
        this.userRepository = userRepository;
    }

    public AccountActivationToken createFor(User user) {
        String value = randomString();
        AccountActivationToken token =
                new AccountActivationToken(value, user, expiresAt(Instant.now()));
        repository.save(token);
        return token;
    }

    public void activateUser(User user) {
        user.setActive();
        userRepository.save(user);
    }


    public Optional<AccountActivationToken> validate(String tokenValue) {
        return repository.findById(tokenValue)
                .filter(AccountActivationToken::isValid);
    }

    public void markUsed(AccountActivationToken token) {
        repository.delete(token);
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

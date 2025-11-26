package ar.uba.fi.ingsoft1.product_example.user.account_activate;

import ar.uba.fi.ingsoft1.product_example.user.User;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

import java.time.Instant;

@Entity
public class AccountActivationToken {

    @Id
    private String value;

    @ManyToOne
    private User user;

    private Instant expiresAt;

    protected AccountActivationToken() {}

    public AccountActivationToken(String value, User user, Instant expiresAt) {
        this.value = value;
        this.user = user;
        this.expiresAt = expiresAt;
    }

    public String getValue() {
        return value;
    }

    public User getUser() {
        return user;
    }

    public boolean isValid() {
        return Instant.now().isBefore(expiresAt);
    }
}

package ar.uba.fi.ingsoft1.product_example.user.refresh_token;

import ar.uba.fi.ingsoft1.product_example.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@NoArgsConstructor
public class RefreshToken {
    @Id
    private String value;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private Instant expiresAt;

    public RefreshToken(String value, User user, Instant expiresAt) {
        this.value = value;
        this.user = user;
        this.expiresAt = expiresAt;
    }

    public String value() { return value; }
    public User user() { return user; }
    public boolean isValid() { return expiresAt.isAfter(Instant.now()); }
}

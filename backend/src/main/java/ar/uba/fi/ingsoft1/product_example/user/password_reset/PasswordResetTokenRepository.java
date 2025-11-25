package ar.uba.fi.ingsoft1.product_example.user.password_reset;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, String> {
}

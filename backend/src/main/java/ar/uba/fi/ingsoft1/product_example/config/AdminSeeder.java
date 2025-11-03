package ar.uba.fi.ingsoft1.product_example.config;

import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserCreateDTO;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;

@Component
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${ADMIN_USERNAME}")
    private String adminUsername;

    @Value("${ADMIN_PASSWORD}")
    private String adminPassword;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        String adminEmail = adminUsername + "@admins.com";

        if (adminUsername.isBlank() || adminPassword.isBlank() ) {
            System.out.println("ADMIN_USERNAME or ADMIN_PASSWORD not set, skipping admin creation.");
            return;
        }

        if (userRepository.findByEmail(adminEmail).isEmpty()) {
            UserCreateDTO adminDto = new UserCreateDTO(
                    "Admin",
                    adminEmail,
                    adminPassword,
                    "ROLE_ADMIN",
                    "Admin",
                    "Admin",
                    30,
                    "Other",
                    "Comedor Central, Buenos Aires",
                    "-"
            );
						User admin = adminDto.asUser(passwordEncoder::encode);
            userRepository.save(admin);
            System.out.println("Admin user created: " + adminUsername);
        } else {
            System.out.println("Admin user already exists: " + adminUsername);
        }
    }
}

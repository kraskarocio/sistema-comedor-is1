package ar.uba.fi.ingsoft1.product_example.user.DTO;

import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserCredentials;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.function.Function;

public record UserCreateDTO(
        @NotBlank String username,
        @NotBlank String email,
        @NotBlank String password,
        @NotBlank String role,
        @NotBlank String name,
        @NotBlank String surname,
        @NotNull @Min(0) Integer age,
        @NotBlank String gender,
        @NotBlank String address,
        String imageUrl
) implements UserCredentials {

    public User asUser(Function<String, String> encryptPassword) {
        return new User(
                username,
                email,
                encryptPassword.apply(password),
                role,
                name,
                surname,
                age,
                gender,
                address,
                imageUrl
        );
    }

    public boolean isCustomer(){
        return this.hasRole("ROLE_USER");
    }

    public boolean isAdmin() {
        return this.hasRole("ROLE_ADMIN");
    }

    public boolean isEmployee() {
        return this.hasRole("ROLE_EMPLOYEE");
    }

    private boolean hasRole(String role) {
        return role.equalsIgnoreCase(this.role);
    }
}

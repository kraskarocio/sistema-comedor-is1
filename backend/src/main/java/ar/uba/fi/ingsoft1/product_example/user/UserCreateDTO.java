package ar.uba.fi.ingsoft1.product_example.user;

import jakarta.validation.constraints.NotBlank;

import java.util.function.Function;

public record UserCreateDTO(
        @NotBlank String username,
        @NotBlank String email,
        @NotBlank String password,
        @NotBlank String role
) implements UserCredentials {
    public User asUser(Function<String, String> encryptPassword) {
        return new User(username, email, encryptPassword.apply(password), role);
    }

		public boolean isAdmin(){
			return this.hasRole("ROLE_ADMIN");
		}

        public boolean isCustomer(){
            return this.hasRole("ROLE_USER");
        }

        public boolean isEmployee(){
            return this.hasRole("ROLE_EMPLOYEE");
        }    

		private boolean hasRole(String role){
			return role.equalsIgnoreCase(this.role);
		}
}

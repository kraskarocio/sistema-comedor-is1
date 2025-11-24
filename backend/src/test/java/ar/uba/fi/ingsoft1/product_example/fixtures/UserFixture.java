package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;
import ar.uba.fi.ingsoft1.product_example.user.User;
import org.springframework.security.authentication.TestingAuthenticationToken;

import java.lang.reflect.Field;

public class UserFixture {

    public static JwtUserDetails jwtUser(String username) {
        return new JwtUserDetails(username, "ROLE_USER");
    }

    public static TestingAuthenticationToken authFor(String username) {
        return new TestingAuthenticationToken(jwtUser(username), null);
    }

		public static User userEntity(Long id, String username, String role) {
				User user = new User(
								username,
								username + "@example.com",
								"123",
								role,
								"Nombre",
								"Apellido",
								23,
								"male",
								"Av smth",
								"example.com"
				);

				try {
						Field idField = User.class.getDeclaredField("id");
						idField.setAccessible(true);
						idField.set(user, id);
						Field passwordField = User.class.getDeclaredField("password");
						passwordField.setAccessible(true);
						passwordField.set(user, "ENC");
				} catch (Exception e) {
						throw new RuntimeException(e);
				}

				return user;
		}

		public static User userEntity(Long id, String username) {
				return userEntity(id, username, "ROLE_USER");
		}

		public static User employeeEntity(Long id, String username) {
				return userEntity(id, username, "ROLE_EMPLOYEE");
		}

		public static Record bundle(String username, Long id, String role) {
				JwtUserDetails jwt = new JwtUserDetails(username, role);
				TestingAuthenticationToken auth = new TestingAuthenticationToken(jwt, null);
				User user = userEntity(id, username, role);
				return new Record(jwt, auth, user);
		}

		public static Record bundle(String username, Long id) {
				return bundle(username, id, "ROLE_USER");
		}

		public static Record employeeBundle(String username, long id){
				return bundle(username, id, "ROLE_EMPLOYEE");
		}

    public record Record(JwtUserDetails principal, TestingAuthenticationToken auth, User user) {}
}

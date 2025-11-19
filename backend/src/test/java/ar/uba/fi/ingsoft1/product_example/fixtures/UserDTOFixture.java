package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.user.DTO.UserCreateDTO;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserDTO;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.TokenDTO;

import java.util.Optional;

public class UserDTOFixture {

    public static UserCreateDTO userCreateDTO(String username, String role) {
        return new UserCreateDTO(
                username,
                username + "@example.com",
                "123",
                role,
                "N",
                "S",
                20,
                "M",
                "Addr",
                null
        );
    }

    public static UserUpdateDTO updateEmpty() {
        return new UserUpdateDTO(
                Optional.empty(), Optional.empty(), Optional.empty(),
                Optional.empty(), Optional.empty(), Optional.empty(),
                Optional.empty(), Optional.empty(), Optional.empty(),
                Optional.empty()
        );
    }

    public static UserDTO userDTO(User user) {
			return new UserDTO(user);
    }
}

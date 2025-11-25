package ar.uba.fi.ingsoft1.product_example.user.DTO;

import ar.uba.fi.ingsoft1.product_example.user.User;

import java.util.Optional;

public record UserUpdateDTO(
        Optional<String> username,
        Optional<String> email,
        Optional<String> password,
        Optional<String> role,
        Optional<String> name,
        Optional<String> surname,
        Optional<Integer> age,
        Optional<String> gender,
        Optional<String> address,
        Optional<String> imageUrl
) {

    public User applyTo(User user) {
        username.ifPresent(user::setUsername);
        email.ifPresent(user::setEmail);
        password.ifPresent(user::setPassword);
        role.ifPresent(user::setRole);
        name.ifPresent(user::setName);
        surname.ifPresent(user::setSurname);
        age.ifPresent(user::setAge);
        gender.ifPresent(user::setGender);
        address.ifPresent(user::setAddress);
        imageUrl.ifPresent(user::setImageUrl);
        return user;
    }
}

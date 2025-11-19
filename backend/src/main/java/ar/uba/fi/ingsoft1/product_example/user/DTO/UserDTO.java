package ar.uba.fi.ingsoft1.product_example.user.DTO;

import ar.uba.fi.ingsoft1.product_example.user.User;

public record UserDTO(
        long id,
        String username,
        String email,
        String role,
        String name,
        String surname,
        int age,
        String gender,
        String address,
        String imageUrl
) {
    public UserDTO(User user) {
        this(
            user.getId(),
            user.getUsername(),
            user.getEmail(),
            user.getRole(),
            user.getName(),
            user.getSurname(),
            user.getAge(),
            user.getGender(),
            user.getAddress(),
            user.getImageUrl()
        );
    }
}

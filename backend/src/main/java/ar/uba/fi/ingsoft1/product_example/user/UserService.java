package ar.uba.fi.ingsoft1.product_example.user;

import ar.uba.fi.ingsoft1.product_example.common.exception.ItemNotFoundException;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserCreateDTO;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserDTO;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.user.exception.DuplicateEmailException;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.RefreshToken;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.RefreshTokenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class UserService implements UserDetailsService {

    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final RefreshTokenService refreshTokenService;

    @Autowired
    UserService(
            JwtService jwtService,
            PasswordEncoder passwordEncoder,
            UserRepository userRepository,
            RefreshTokenService refreshTokenService
    ) {
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.userRepository = userRepository;
        this.refreshTokenService = refreshTokenService;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository
                .findByEmail(username)
                .orElseThrow(() -> {
                    var msg = String.format("User with email '%s' not found", username);
                    return new UsernameNotFoundException(msg);
                });
    }

    Optional<TokenDTO> createUser(UserCreateDTO data) {
        checkForbiddenRoles(data);
        checkUniqueEmail(data);
        var user = data.asUser(passwordEncoder::encode);
        userRepository.save(user);
        return Optional.of(generateTokens(user));
    }

    boolean userExistsByEmail(String email) {
        return userRepository.findByEmail(email).isPresent();
    }

    Optional<TokenDTO> loginUser(UserCredentials data) {
        Optional<User> maybeUser = userRepository.findByEmail(data.email());        
        if (maybeUser.isEmpty()) {
            return Optional.empty();
        }
        
        User user = maybeUser.get();
        
        if (!passwordEncoder.matches(data.password(), user.getPassword())) {
            return Optional.empty();
        }
        
        return Optional.of(generateTokens(user));
    }

    Optional<TokenDTO> refresh(RefreshDTO data) {
        return refreshTokenService.findByValue(data.refreshToken())
                .map(RefreshToken::user)
                .map(this::generateTokens);
    }

    private TokenDTO generateTokens(User user) {
        String accessToken = jwtService.createToken(new JwtUserDetails(
                user.getUsername(),
                user.getRole()
        ));
        RefreshToken refreshToken = refreshTokenService.createFor(user);
        return new TokenDTO(accessToken, refreshToken.value());
    }

    public List<UserDTO> getEmployees() {
        return userRepository.findByRole("ROLE_EMPLOYEE")
                .stream()
                .map(UserDTO::new)
                .toList();
    }

    public Page<UserDTO> getEmployeesPaginated(int page, int size, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("asc") 
					? Sort.by("createdAt").ascending()
					: Sort.by("createdAt").descending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return userRepository.findByRole("ROLE_EMPLOYEE", pageable).map(UserDTO::new);
    }

    public UserDTO createEmployee(UserCreateDTO data) {
        checkUniqueEmail(data);
        var employee = data.asUser(passwordEncoder::encode);
        userRepository.save(employee);
        return new UserDTO(employee);
    }

    public void deleteEmployee(Long id) throws Exception {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ItemNotFoundException("User not found with id ", id));
        checkIsEmployee(user, "delete");
        userRepository.delete(user);
    }

    public Optional<UserDTO> updateEmployee(Long id, UserUpdateDTO update) throws ItemNotFoundException {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ItemNotFoundException("User not found with id ", id));
        checkIsEmployee(user, "update");
        update.applyTo(user);
        userRepository.save(user);
        return Optional.of(new UserDTO(user));
    }

    private void checkForbiddenRoles(UserCreateDTO data) {
        if (data.isAdmin() || data.isEmployee()) {
            throw new AccessDeniedException("Cannot create admin or employee via this endpoint");
        }
    }

    private void checkIsEmployee(User data, String method) {
        if (!data.isEmployee()) {
            throw new AccessDeniedException(String.format("Cannot %s a non-employee user", method));
        }
    }

    private void checkUniqueEmail(UserCreateDTO data) {
        if (userRepository.findByEmail(data.email()).isPresent()) {
            throw new DuplicateEmailException(data.email());
        }
    }

    public void changePassword(User user, String newPassword) {
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    public Optional<UserDTO> getUserById(Long id) {
        return userRepository.findById(id).map(UserDTO::new);
    }

}

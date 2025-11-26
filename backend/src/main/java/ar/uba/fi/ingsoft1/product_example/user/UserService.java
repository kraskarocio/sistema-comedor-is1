package ar.uba.fi.ingsoft1.product_example.user;

import ar.uba.fi.ingsoft1.product_example.common.exception.ItemNotFoundException;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserCreateDTO;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserDTO;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.user.account_activate.AccountActivationToken;
import ar.uba.fi.ingsoft1.product_example.user.exception.DuplicateEmailException;
import ar.uba.fi.ingsoft1.product_example.user.exception.DuplicateUsernameException;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.RefreshToken;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.RefreshTokenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import ar.uba.fi.ingsoft1.product_example.user.account_activate.AccountActivationService;
import ar.uba.fi.ingsoft1.product_example.common.EmailService.EmailService;
import ar.uba.fi.ingsoft1.product_example.common.EmailService.emails.ActivateAccountEmailContent;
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
import org.springframework.beans.factory.annotation.Value;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class UserService implements UserDetailsService {

    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final RefreshTokenService refreshTokenService;
    private final AccountActivationService activationService;
    private final EmailService emailService;
    @Value("${EXTERNAL_URL:http://localhost:20700}")
    private String externalUrl;


    @Autowired
    public UserService(
            JwtService jwtService,
            PasswordEncoder passwordEncoder,
            UserRepository userRepository,
            RefreshTokenService refreshTokenService,
            AccountActivationService activationService,
            EmailService emailService
        ) {
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.userRepository = userRepository;
        this.refreshTokenService = refreshTokenService;
        this.activationService = activationService;
        this.emailService = emailService;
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

    public UserDTO userCreateSeeder(UserCreateDTO data) {
        checkUniqueEmail(data);
        checkUniqueUsername(data);
        var user = data.asUser(passwordEncoder::encode);
        user.setActive();
        return new UserDTO(userRepository.save(user));
    }

    public UserDTO createUser(UserCreateDTO data) {
        checkUniqueEmail(data);
        checkUniqueUsername(data);
        var user = data.asUser(passwordEncoder::encode);
        UserDTO userDTO = new UserDTO(userRepository.save(user));

        if (!user.isActive()) {           
            AccountActivationToken token = activationService.createFor(user);
            String url =  externalUrl + "/login?token=" + token.getValue();
            emailService.sendEmail(
                    new ActivateAccountEmailContent(user.getEmail(), url)
            );
        } 
        return userDTO;
    }

    boolean userExistsByEmail(String email) {
        return userRepository.findByEmail(email).isPresent();
    }

    Optional<TokenDTO> loginUser(UserCredentials data) {
        Optional<User> maybeUser = userRepository.findByEmail(data.email());
        if (maybeUser.isEmpty() || !maybeUser.get().isActive()) {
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
                user.getRole()));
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

    public void deleteUser(Long id) throws ItemNotFoundException {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ItemNotFoundException("User not found with id ", id));

        userRepository.delete(user);
    }

    public Optional<UserDTO> updateUser(Long id, UserUpdateDTO update) throws ItemNotFoundException {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ItemNotFoundException("User not found with id ", id));
        update.applyTo(user);
        userRepository.save(user);
        return Optional.of(new UserDTO(user));
    }

    private void checkUniqueEmail(UserCreateDTO data) {
        if (userRepository.findByEmail(data.email()).isPresent()) {
            throw new DuplicateEmailException();
        }
    }

    private void checkUniqueUsername(UserCreateDTO data) {
        if (userRepository.findByUsername(data.username()).isPresent()) {
            throw new DuplicateUsernameException();
        }
    }

    public void changePassword(User user, String newPassword) {
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public Optional<UserDTO> getUserById(Long id) {
        return userRepository.findById(id).map(UserDTO::new);
    }

    public Optional<UserDTO> getUserByUsername(String username) {
        return userRepository.findByUsername(username).map(UserDTO::new);
    }

}

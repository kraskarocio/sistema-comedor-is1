package ar.uba.fi.ingsoft1.product_example.user;

import ar.uba.fi.ingsoft1.product_example.common.EmailService.EmailService;
import ar.uba.fi.ingsoft1.product_example.common.EmailService.emails.EmailContent;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtService;
import ar.uba.fi.ingsoft1.product_example.fixtures.UserDTOFixture;
import ar.uba.fi.ingsoft1.product_example.fixtures.UserFixture;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserCreateDTO;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.user.account_activate.AccountActivationService;
import ar.uba.fi.ingsoft1.product_example.user.account_activate.AccountActivationToken;
import ar.uba.fi.ingsoft1.product_example.user.exception.DuplicateEmailException;
import ar.uba.fi.ingsoft1.product_example.user.exception.DuplicateUsernameException;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.RefreshToken;
import ar.uba.fi.ingsoft1.product_example.user.refresh_token.RefreshTokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.*;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class UserServiceTest {

    private JwtService jwtService;
    private PasswordEncoder passwordEncoder;
    private UserRepository userRepository;
    private RefreshTokenService refreshTokenService;
    private AccountActivationService activationService;
    private EmailService emailService;
    private UserService userService;

    @BeforeEach
    void setup() {
        jwtService = mock(JwtService.class);
        passwordEncoder = mock(PasswordEncoder.class);
        userRepository = mock(UserRepository.class);
        refreshTokenService = mock(RefreshTokenService.class);
        activationService = mock(AccountActivationService.class);
        emailService = mock(EmailService.class);

        userService = new UserService(
                jwtService,
                passwordEncoder,
                userRepository,
                refreshTokenService,
                activationService,
                emailService
        );
    }

    @Test
    void loadUserByUsername_ok() {
        User user = UserFixture.userEntity(1L, "user");
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));

        var result = userService.loadUserByUsername("user@example.com");

        assertEquals(user, result);
    }

    @Test
    void loadUserByUsername_notFound() {
        when(userRepository.findByEmail("missing@example.com")).thenReturn(Optional.empty());

        assertThrows(UsernameNotFoundException.class, () ->
                userService.loadUserByUsername("missing@example.com")
        );
    }

    @Test
    void createUser_ok() {
        UserCreateDTO dto = UserDTOFixture.userCreateDTO("newUser", "ROLE_USER");

        when(userRepository.findByEmail(dto.email())).thenReturn(Optional.empty());
        when(userRepository.findByUsername(dto.username())).thenReturn(Optional.empty());
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");

        // Return the same user instance passed to save, but assign an id so DTO can read username
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(1L);
            return u;
        });

        // stub activation token to avoid nulls in email link
        when(activationService.createFor(any(User.class)))
                .thenReturn(new AccountActivationToken("TOK", UserFixture.userEntity(1L, "newUser"), Instant.now().plus(1, ChronoUnit.HOURS)));

        var result = userService.createUser(dto);

        assertNotNull(result);
        assertEquals("newUser", result.username());

        // verify password was encoded and repository.save was called with encoded password
        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        assertEquals("encodedPassword", captor.getValue().getPassword());

        verify(activationService, times(1)).createFor(any(User.class));
        verify(emailService, times(1)).sendEmail(any(EmailContent.class));
    }

    @Test
    void createUser_sendsActivationEmail_withTokenLink() {
        UserCreateDTO dto = UserDTOFixture.userCreateDTO("newUser", "ROLE_USER");

        when(userRepository.findByEmail(dto.email())).thenReturn(Optional.empty());
        when(userRepository.findByUsername(dto.username())).thenReturn(Optional.empty());
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(UserFixture.userEntity(1L, "newUser"));

        AccountActivationToken token = new AccountActivationToken("MYTOKEN", UserFixture.userEntity(1L, "newUser"), Instant.now().plus(1, ChronoUnit.HOURS));
        when(activationService.createFor(any(User.class))).thenReturn(token);

        ArgumentCaptor<EmailContent> emailCaptor = ArgumentCaptor.forClass(EmailContent.class);

        userService.createUser(dto);

        verify(emailService, times(1)).sendEmail(emailCaptor.capture());
        EmailContent sent = emailCaptor.getValue();
        assertEquals(dto.email(), sent.getEmail());
        assertTrue(sent.getContent().contains("MYTOKEN") || sent.getContent().contains("/login?token=" + token.getValue()));
    }

    @Test
    void createUser_duplicateEmail() {
        UserCreateDTO dto = UserDTOFixture.userCreateDTO("exists", "ROLE_USER");

        when(userRepository.findByEmail("exists@example.com"))
                .thenReturn(Optional.of(UserFixture.userEntity(1L, "exists")));

        assertThrows(DuplicateEmailException.class, () ->
                userService.createUser(dto)
        );
    }

    @Test
    void createUser_duplicateUsername() {
        UserCreateDTO dto = UserDTOFixture.userCreateDTO("exists", "ROLE_USER");

        when(userRepository.findByEmail("exists@example.com")).thenReturn(Optional.empty());
        when(userRepository.findByUsername("exists"))
                .thenReturn(Optional.of(UserFixture.userEntity(1L, "exists")));

        assertThrows(DuplicateUsernameException.class, () ->
                userService.createUser(dto)
        );
    }

    @Test
    void userExistsByEmail_true() {
        when(userRepository.findByEmail("a@example.com"))
                .thenReturn(Optional.of(UserFixture.userEntity(1L, "a")));

        assertTrue(userService.userExistsByEmail("a@example.com"));
    }

    @Test
    void userExistsByEmail_false() {
        when(userRepository.findByEmail("b@example.com"))
                .thenReturn(Optional.empty());

        assertFalse(userService.userExistsByEmail("b@example.com"));
    }

    @Test
    void loginUser_ok() {
        User user = UserFixture.userEntity(1L, "user");

        when(userRepository.findByEmail("user@example.com"))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches("123", "ENC")).thenReturn(true);

        when(jwtService.createToken(any())).thenReturn("ACCESS");
        when(refreshTokenService.createFor(any()))
                .thenReturn(new RefreshToken("REFRESH", user, Instant.now()));

        UserCredentials creds = new UserCredentials() {
            @Override public String email() { return "user@example.com"; }
            @Override public String password() { return "123"; }
        };

        var result = userService.loginUser(creds);

        //assertTrue(result.isPresent());
        //assertEquals("ACCESS", result.get().accessToken()); ??
    }

    @Test
    void loginUser_wrongPassword() {
        User user = UserFixture.userEntity(1L, "user");

        when(userRepository.findByEmail("user@example.com"))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches("wrong", "ENC")).thenReturn(false);

        UserCredentials creds = new UserCredentials() {
            @Override public String email() { return "user@example.com"; }
            @Override public String password() { return "wrong"; }
        };

        var result = userService.loginUser(creds);

        assertTrue(result.isEmpty());
    }

    @Test
    void loginUser_notExists() {
        when(userRepository.findByEmail("none@example.com"))
                .thenReturn(Optional.empty());

        UserCredentials creds = new UserCredentials() {
            @Override public String email() { return "none@example.com"; }
            @Override public String password() { return "123"; }
        };

        var result = userService.loginUser(creds);

        assertTrue(result.isEmpty());
    }

    @Test
    void refresh_ok() {
        User user = UserFixture.userEntity(1L, "u");

        when(refreshTokenService.findByValue("R123"))
                .thenReturn(Optional.of(new RefreshToken("R123", user, Instant.now())));

        when(jwtService.createToken(any())).thenReturn("ACC");
        when(refreshTokenService.createFor(user))
                .thenReturn(new RefreshToken("NEW", user, Instant.now()));

        var result = userService.refresh(new RefreshDTO("R123"));

        assertTrue(result.isPresent());
        assertEquals("ACC", result.get().accessToken());
        assertEquals("NEW", result.get().refreshToken());
    }

    @Test
    void refresh_invalid() {
        when(refreshTokenService.findByValue("BAD"))
                .thenReturn(Optional.empty());

        var result = userService.refresh(new RefreshDTO("BAD"));

        assertTrue(result.isEmpty());
    }

    @Test
    void getEmployees_ok() {
        when(userRepository.findByRole("ROLE_EMPLOYEE"))
                .thenReturn(List.of(UserFixture.employeeEntity(1L, "emp1"), UserFixture.employeeEntity(2L, "emp2")));

        var list = userService.getEmployees();

        assertEquals(2, list.size());
    }

    @Test
    void getEmployeesPaginated_asc() {
        Pageable pageable = PageRequest.of(0, 10, Sort.by("createdAt").ascending());
        Page<User> page = new PageImpl<>(List.of(UserFixture.employeeEntity(1L, "emp")));

        when(userRepository.findByRole("ROLE_EMPLOYEE", pageable))
                .thenReturn(page);

        var result = userService.getEmployeesPaginated(0, 10, "asc");

        assertEquals(1, result.getTotalElements());
    }

    @Test
    void getEmployeesPaginated_desc() {
        Pageable pageable = PageRequest.of(0, 10, Sort.by("createdAt").descending());
        Page<User> page = new PageImpl<>(List.of(UserFixture.employeeEntity(1L, "emp")));

        when(userRepository.findByRole("ROLE_EMPLOYEE", pageable))
                .thenReturn(page);

        var result = userService.getEmployeesPaginated(0, 10, "desc");

        assertEquals(1, result.getTotalElements());
    }

    @Test
    void deleteUser_ok() {
        User emp = UserFixture.employeeEntity(1L, "emp");
        when(userRepository.findById(1L)).thenReturn(Optional.of(emp));

        assertDoesNotThrow(() -> userService.deleteUser(1L));

        verify(userRepository).delete(emp);
    }

    @Test
    void deleteUser_notFound() {
        when(userRepository.findById(10L)).thenReturn(Optional.empty());

        assertThrows(ar.uba.fi.ingsoft1.product_example.common.exception.ItemNotFoundException.class, () ->
                userService.deleteUser(10L)
        );
    }

    @Test
    void updateUser_ok() throws ar.uba.fi.ingsoft1.product_example.common.exception.ItemNotFoundException {
        User emp = UserFixture.employeeEntity(3L, "emp");
        when(userRepository.findById(3L)).thenReturn(Optional.of(emp));

        UserUpdateDTO update = new UserUpdateDTO(
                Optional.of("newName"),
                Optional.empty(),
                Optional.empty(),
                Optional.empty(),
                Optional.empty(),
                Optional.empty(),
                Optional.empty(),
                Optional.empty(),
                Optional.empty(),
                Optional.empty()
        );

        var result = userService.updateUser(3L, update);

        assertTrue(result.isPresent());
        assertEquals("newName", result.get().username());
    }

    @Test
    void updateUser_notFound() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ar.uba.fi.ingsoft1.product_example.common.exception.ItemNotFoundException.class, () ->
                userService.updateUser(99L, UserDTOFixture.updateEmpty())
        );
    }

    @Test
    void changePassword_ok() {
        User user = UserFixture.userEntity(1L, "user");
        when(passwordEncoder.encode("newPassword")).thenReturn("newEncodedPassword");

        userService.changePassword(user, "newPassword");

        verify(userRepository).save(user);
        assertEquals("newEncodedPassword", user.getPassword());
    }

    @Test
    void findById_ok() {
        User user = UserFixture.userEntity(1L, "user");
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        var result = userService.findById(1L);

        assertTrue(result.isPresent());
        assertEquals(user, result.get());
    }

    @Test
    void findById_notFound() {
        when(userRepository.findById(1L)).thenReturn(Optional.empty());

        var result = userService.findById(1L);

        assertTrue(result.isEmpty());
    }

    @Test
    void findByUsername_ok() {
        User user = UserFixture.userEntity(1L, "user");
        when(userRepository.findByUsername("user")).thenReturn(Optional.of(user));

        var result = userService.findByUsername("user");

        assertTrue(result.isPresent());
        assertEquals(user, result.get());
    }

    @Test
    void findByUsername_notFound() {
        when(userRepository.findByUsername("user")).thenReturn(Optional.empty());

        var result = userService.findByUsername("user");

        assertTrue(result.isEmpty());
    }

    @Test
    void getUserById_ok() {
        User user = UserFixture.userEntity(1L, "user");
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        var result = userService.getUserById(1L);

        assertTrue(result.isPresent());
        assertEquals("user", result.get().username());
    }

    @Test
    void getUserById_notFound() {
        when(userRepository.findById(1L)).thenReturn(Optional.empty());

        var result = userService.getUserById(1L);

        assertTrue(result.isEmpty());
    }

    @Test
    void getUserByUsername_ok() {
        User user = UserFixture.userEntity(1L, "user");
        when(userRepository.findByUsername("user")).thenReturn(Optional.of(user));

        var result = userService.getUserByUsername("user");

        assertTrue(result.isPresent());
        assertEquals("user", result.get().username());
    }

    @Test
    void getUserByUsername_notFound() {
        when(userRepository.findByUsername("user")).thenReturn(Optional.empty());

        var result = userService.getUserByUsername("user");

        assertTrue(result.isEmpty());
    }
}

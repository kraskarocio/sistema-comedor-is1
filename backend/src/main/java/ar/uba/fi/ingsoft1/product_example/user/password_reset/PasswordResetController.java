package ar.uba.fi.ingsoft1.product_example.user.password_reset;

import ar.uba.fi.ingsoft1.product_example.common.EmailService.EmailService;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Value;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import ar.uba.fi.ingsoft1.product_example.user.UserService;
import ar.uba.fi.ingsoft1.product_example.user.password_reset.dto.PasswordResetRequestDTO;
import ar.uba.fi.ingsoft1.product_example.user.password_reset.dto.PasswordResetSubmitDTO;
import ar.uba.fi.ingsoft1.product_example.common.EmailService.emails.ResetPasswordEmailContent;

@RestController
@RequestMapping("/password-reset")
@Tag(name = "Password Reset", description = "Endpoints for managing password reset")
public class PasswordResetController {
    private final UserRepository userRepository;
    private final PasswordResetService passwordResetService;
    private final EmailService emailService;
    private final UserService userService;
    @Value("${EXTERNAL_URL}")
    private String externalUrl;

    public PasswordResetController(
            UserRepository userRepository,
            PasswordResetService passwordResetService,
            EmailService emailService,
            UserService userService
    ) {
        this.userRepository = userRepository;
        this.passwordResetService = passwordResetService;
        this.emailService = emailService;
        this.userService = userService;
    }

    @PostMapping("/request")
    @Operation(summary = "Request a password reset link")
    @ResponseStatus(HttpStatus.OK)
    @ApiResponse(responseCode = "400", description = "Invalid email", content = @Content)
    @ApiResponse(responseCode = "404", description = "No user found with the provided email", content = @Content)
    public void requestReset(@RequestBody PasswordResetRequestDTO dto) {
    if (!isValidEmail(dto.email())) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid email format");
    }

    User user = userRepository.findByEmail(dto.email())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No user found with the provided email"));

    PasswordResetToken token = passwordResetService.createFor(user);
    String link = externalUrl + "/reset?token=" + token.value();
    emailService.sendEmail(new ResetPasswordEmailContent(dto.email(), link));
}

    @PostMapping("/submit")
    @ResponseStatus(HttpStatus.OK)
    public void submitNewPassword(@RequestBody PasswordResetSubmitDTO dto) {

        PasswordResetToken token = passwordResetService.validate(dto.token())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        userService.changePassword(token.user(), dto.newPassword());

        passwordResetService.markUsed(token);
    }

    private boolean isValidEmail(String email) {
        if (email == null || email.length() <= 4) return false;
        return email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    }
}

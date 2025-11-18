package ar.uba.fi.ingsoft1.product_example.user.password_reset;

import ar.uba.fi.ingsoft1.product_example.common.EmailService.EmailService;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import ar.uba.fi.ingsoft1.product_example.user.UserService;
import ar.uba.fi.ingsoft1.product_example.user.password_reset.dto.PasswordResetRequestDTO;
import ar.uba.fi.ingsoft1.product_example.user.password_reset.dto.PasswordResetSubmitDTO;
import ar.uba.fi.ingsoft1.product_example.common.EmailService.emails.EmailContent;
import ar.uba.fi.ingsoft1.product_example.common.EmailService.emails.ResetPasswordEmailContent;
import ar.uba.fi.ingsoft1.product_example.common.EmailService.EmailService;

@RestController
@RequestMapping("/password-reset")
public class PasswordResetController {
    private final UserRepository userRepository;
    private final PasswordResetService passwordResetService;
    private final EmailService emailService;
    private final UserService userService;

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
    @ResponseStatus(HttpStatus.OK)
    public void requestReset(@RequestBody PasswordResetRequestDTO dto) {
        User user = userRepository.findByEmail(dto.email())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        PasswordResetToken token = passwordResetService.createFor(user);
        String link = "https://localhost:20700/reset?token=" + token.value();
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
}

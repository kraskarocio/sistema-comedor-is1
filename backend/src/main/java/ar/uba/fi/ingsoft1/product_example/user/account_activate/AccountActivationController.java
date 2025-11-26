package ar.uba.fi.ingsoft1.product_example.user.account_activate;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/activation")
public class AccountActivationController {

    private final AccountActivationService service;

    public AccountActivationController(AccountActivationService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<?> activate(@RequestBody ActivateAccountRequestDTO request) {
        return service.validate(request.token())
                .map(t -> {
                    service.activateUser(t.getUser());
                    service.markUsed(t);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.badRequest().body("Invalid or expired token"));
    }
}

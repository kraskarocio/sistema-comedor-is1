package ar.uba.fi.ingsoft1.product_example.user;

import ar.uba.fi.ingsoft1.product_example.common.exception.ItemNotFoundException;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserCreateDTO;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserDTO;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserUpdateDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
@Tag(name = "Users")
class UserRestController {
    private final UserService userService;

    @Autowired
    public UserRestController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping(produces = "application/json")
    @Operation(summary = "Create a new user")
    @ResponseStatus(HttpStatus.CREATED)
    @ApiResponse(responseCode = "409", description = "User already exists", content = @Content)
    ResponseEntity<TokenDTO> signUp(
            @Valid @NonNull @RequestBody UserCreateDTO data
    ) {
        return userService.createUser(data)
                .map(tk -> ResponseEntity.status(HttpStatus.CREATED).body(tk))
                .orElse(ResponseEntity.status(HttpStatus.CONFLICT).build());
    }

    @GetMapping("/employees")
    @Operation(summary = "Get all employees")
    public ResponseEntity<List<UserDTO>> getEmployees() {
        return ResponseEntity.ok(userService.getEmployees());
    }

    @GetMapping("/employees/paginable")
    @Operation(summary = "Get all employees")
    public Page<UserDTO> getEmployeesPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "asc") String sortDir
    ) {
        return userService.getEmployeesPaginated(page, size, sortDir);
    }

    @PostMapping("/employees")
    @Operation(summary = "Create a new employee")
    @ApiResponse(responseCode = "201", description = "Employee successfully created",
            content = @Content(schema = @Schema(implementation = UserDTO.class)))
    @ApiResponse(responseCode = "403", description = "Forbidden - User does not have ADMIN privileges")
    public ResponseEntity<UserDTO> createEmployee(@Valid @RequestBody UserCreateDTO data) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createEmployee(data));
    }

    @PatchMapping("/employees/{id}")
    @Operation(
            summary = "Update an existing employee",
            description = "Updates an employee by its ID with the provided data. " +
                    "Accessible only to users with the 'ADMIN' role."
    )
    @ApiResponse(responseCode = "200", description = "Employee successfully updated")
    @ApiResponse(responseCode = "403", description = "Forbidden - User does not have ADMIN privileges")
    @ApiResponse(responseCode = "404", description = "Employee not found")
    public ResponseEntity<UserDTO> updateEmployee(
            @PathVariable Long id,
            @Valid @RequestBody UserUpdateDTO data
    ) throws ItemNotFoundException {
        return userService.updateEmployee(id, data)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/employees/{id}")
    @Operation(
            summary = "Delete an employee",
            description = "Deletes an employee by its ID. " +
                    "Accessible only to users with the 'ADMIN' role."
    )
    @ApiResponse(responseCode = "200", description = "Employee successfully deleted")
    @ApiResponse(responseCode = "403", description = "Forbidden - User does not have ADMIN privileges")
    @ApiResponse(responseCode = "404", description = "Employee not found")
    public ResponseEntity<Void> deleteEmployee(@PathVariable Long id) throws Exception {
        userService.deleteEmployee(id);
        return ResponseEntity.noContent().build();
    }
}

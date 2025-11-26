package ar.uba.fi.ingsoft1.product_example.promotions;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.util.UriComponentsBuilder;

import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;
import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnCreate;
import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnPatch;
import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnUpdate;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserService;
import ar.uba.fi.ingsoft1.product_example.promotions.support.CartItemViewFromCartRequestBuilder;

import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

// --- Swagger / OpenAPI imports ---
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/promotions")
@RequiredArgsConstructor
@Tag(name = "Promotions", description = "CRUD operations for promotions and pricing of carts using active promotions.")
public class PromotionController {

    private final PromotionCrudService crudService;
    private final PromotionPricingService pricingService;
    private final CartItemViewFromCartRequestBuilder cartRequestBuilder;
    private final UserService userService;

    @GetMapping
    @Operation(summary = "List promotions", description = "Returns all promotions. If `at` is provided, only promotions that are active at that moment are returned.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "List of promotions", content = @Content(mediaType = "application/json", array = @ArraySchema(schema = @Schema(implementation = PromotionView.class))))
    })
    public List<PromotionView> list(
            @Parameter(description = "Point in time used to filter promotions by activity. "
                    + "If omitted, the current time is used.", example = "2025-11-24T15:30:00Z") @RequestParam(name = "at", required = false) OffsetDateTime at) {

        return crudService.list(Optional.ofNullable(at));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get promotion by id", description = "Returns the promotion identified by the given id.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Promotion found", content = @Content(mediaType = "application/json", schema = @Schema(implementation = PromotionView.class))),
            @ApiResponse(responseCode = "404", description = "Promotion not found")
    })
    public PromotionView get(
            @Parameter(description = "Promotion identifier", example = "1") @PathVariable Long id) {
        return crudService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create promotion", description = "Creates a new promotion using the provided data.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Promotion created successfully", content = @Content(mediaType = "application/json", schema = @Schema(implementation = PromotionView.class))),
            @ApiResponse(responseCode = "400", description = "Validation error in request body"),
            @ApiResponse(responseCode = "409", description = "Promotion conflicts with an existing one")
    })
    public ResponseEntity<PromotionView> create(
            @AuthenticationPrincipal JwtUserDetails principal,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Promotion data to create", required = true, content = @Content(schema = @Schema(implementation = PromotionUpsertDTO.class))) @RequestBody @Validated(OnCreate.class) PromotionUpsertDTO dto,
            UriComponentsBuilder ucb) {

        var view = crudService.create(dto);
        var location = ucb.path("/promotions/{id}").buildAndExpand(view.id()).toUri();
        return ResponseEntity.created(location).body(view);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Replace promotion", description = "Replaces an existing promotion identified by `id` with the given data.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Promotion replaced", content = @Content(mediaType = "application/json", schema = @Schema(implementation = PromotionView.class))),
            @ApiResponse(responseCode = "400", description = "Validation error in request body"),
            @ApiResponse(responseCode = "404", description = "Promotion not found")
    })
    public PromotionView replace(
            @AuthenticationPrincipal JwtUserDetails principal,
            @Parameter(description = "Promotion identifier", example = "1") @PathVariable Long id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Full promotion data to replace the existing one", required = true, content = @Content(schema = @Schema(implementation = PromotionUpsertDTO.class))) @RequestBody @Validated(OnUpdate.class) PromotionUpsertDTO dto) {

        return crudService.replace(id, dto);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Patch promotion", description = "Partially updates fields of an existing promotion.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Promotion patched", content = @Content(mediaType = "application/json", schema = @Schema(implementation = PromotionView.class))),
            @ApiResponse(responseCode = "400", description = "Validation error in request body"),
            @ApiResponse(responseCode = "404", description = "Promotion not found")
    })
    public PromotionView patch(
            @AuthenticationPrincipal JwtUserDetails principal,
            @Parameter(description = "Promotion identifier", example = "1") @PathVariable Long id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Fields to update in the promotion", required = true, content = @Content(schema = @Schema(implementation = PromotionPatchDTO.class))) @RequestBody @Validated(OnPatch.class) PromotionPatchDTO dto) {

        return crudService.patch(id, dto);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete promotion", description = "Deletes the promotion identified by the given id.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Promotion deleted"),
            @ApiResponse(responseCode = "404", description = "Promotion not found")
    })
    public void delete(
            @AuthenticationPrincipal JwtUserDetails principal,
            @Parameter(description = "Promotion identifier", example = "1") @PathVariable Long id) {

        crudService.delete(id);
    }

    @PostMapping("/price-cart")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Price cart using active promotions", description = "Applies all active promotions to the given cart snapshot and returns pricing details. "
            + "Customer segments are resolved from the authenticated user.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Cart priced successfully", content = @Content(mediaType = "application/json", schema = @Schema(implementation = PromotionPricingService.PricingResult.class))),
            @ApiResponse(responseCode = "400", description = "Invalid cart payload")
    })
    public PromotionPricingService.PricingResult priceCart(
            @AuthenticationPrincipal JwtUserDetails principal,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Cart snapshot with item identifiers, type and quantity. "
                    + "Prices and categories are resolved on the backend.", required = true, content = @Content(schema = @Schema(implementation = CartPricingRequestDTO.class))) @RequestBody CartPricingRequestDTO request) {
        var items = cartRequestBuilder.fromRequest(request);
        var segments = resolveSegmentsForPrincipal(principal);
        return pricingService.applyPromotionsToItems(items, segments);
    }

    private Set<String> resolveSegmentsForPrincipal(JwtUserDetails principal) {
        if (principal == null || principal.username() == null) {
            return Set.of();
        }
        // we look up the User by username
        return userService.findByUsername(principal.username())
                .map(this::segmentsForUser)
                .orElse(Set.of());
    }

    private Set<String> segmentsForUser(User user) {
        if (user == null || user.getEmail() == null) {
            return Set.of();
        }
        return segmentsForEmail(user.getEmail());
    }

    private Set<String> segmentsForEmail(String email) {
        Set<String> result = new HashSet<>();

        String lower = email.toLowerCase(Locale.ROOT);
        if (lower.endsWith("@fi.uba.ar")) {
            result.add("FIUBA");
        }
        // Future: add more mappings here (e.g. VIP, STAFF, etc.)

        return Set.copyOf(result);
    }
}

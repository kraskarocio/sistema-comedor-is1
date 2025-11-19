package ar.uba.fi.ingsoft1.product_example.promotions;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.util.UriComponentsBuilder;

import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnCreate;
import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnPatch;
import ar.uba.fi.ingsoft1.product_example.promotions.validation.OnUpdate;
import ar.uba.fi.ingsoft1.product_example.promotions.support.CartItemViewFromCartRequestBuilder;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/promotions")
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionCrudService crudService;
    private final PromotionPricingService pricingService;
    private final CartItemViewFromCartRequestBuilder cartRequestBuilder;

    @GetMapping
    public List<PromotionView> list(@RequestParam(name = "at", required = false) OffsetDateTime at) {
        return crudService.list(Optional.ofNullable(at));
    }

    @GetMapping("/{id}")
    public PromotionView get(@PathVariable Long id) {
        return crudService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PromotionView> create(@RequestBody @Validated(OnCreate.class) PromotionUpsertDTO dto,
            UriComponentsBuilder ucb) {
        var view = crudService.create(dto);
        var location = ucb.path("/promotions/{id}").buildAndExpand(view.id()).toUri();
        return ResponseEntity.created(location).body(view);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public PromotionView replace(@PathVariable Long id,
            @RequestBody @Validated(OnUpdate.class) PromotionUpsertDTO dto) {
        return crudService.replace(id, dto);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public PromotionView patch(@PathVariable Long id, @RequestBody @Validated(OnPatch.class) PromotionPatchDTO dto) {
        return crudService.patch(id, dto);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        crudService.delete(id);
    }

    /**
     * Price a cart snapshot using current active promotions.
     *
     * This is intended to be called from the frontend whenever the cart changes.
     * It expects only item ids, type and quantity; it resolves prices and
     * categories
     * from the database and uses the PromotionPricingService.
     */
    @PostMapping("/price-cart")
    public PromotionPricingService.PricingResult priceCart(@RequestBody CartPricingRequestDTO request) {
        var items = cartRequestBuilder.fromRequest(request);
        return pricingService.applyPromotionsToItems(items);
    }
}

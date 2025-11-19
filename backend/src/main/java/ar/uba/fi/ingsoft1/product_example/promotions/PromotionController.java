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

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/promotions")
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionCrudService service;

    @GetMapping
    public List<PromotionView> list(@RequestParam(name = "at", required = false) OffsetDateTime at) {
        return service.list(Optional.ofNullable(at));
    }

    @GetMapping("/{id}")
    public PromotionView get(@PathVariable Long id) {
        return service.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PromotionView> create(@RequestBody @Validated(OnCreate.class) PromotionUpsertDTO dto,
                                                UriComponentsBuilder ucb) {
        var view = service.create(dto);
        var location = ucb.path("/promotions/{id}").buildAndExpand(view.id()).toUri();
        return ResponseEntity.created(location).body(view);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public PromotionView replace(@PathVariable Long id,
                                 @RequestBody @Validated(OnUpdate.class) PromotionUpsertDTO dto) {
        return service.replace(id, dto);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public PromotionView patch(@PathVariable Long id, @RequestBody @Validated(OnPatch.class) PromotionPatchDTO dto) {
        return service.patch(id, dto);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}

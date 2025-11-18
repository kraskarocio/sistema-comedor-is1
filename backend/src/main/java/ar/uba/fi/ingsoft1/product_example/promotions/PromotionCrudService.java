package ar.uba.fi.ingsoft1.product_example.promotions;

import ar.uba.fi.ingsoft1.product_example.common.exception.ItemNotFoundException;
import ar.uba.fi.ingsoft1.product_example.common.services.ImageService;
import ar.uba.fi.ingsoft1.product_example.promotions.errors.DomainValidationException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.openapitools.jackson.nullable.JsonNullable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Consumer;

@Service
@RequiredArgsConstructor
public class PromotionCrudService {

    private final PromotionRepository repo;
    private final ObjectMapper om;
    private final ImageService imageService;

    @Transactional(readOnly = true)
    public List<PromotionView> list(Optional<OffsetDateTime> atOpt) {
        var promos = atOpt.isPresent()
                ? repo.findActiveAt(atOpt.get())
                : repo.findAll(Sort.by(Sort.Direction.DESC, "priority").and(Sort.by("id")));
        return promos.stream().map(this::toView).toList();
    }

    @Transactional(readOnly = true)
    public PromotionView get(Long id) {
        return toView(repo.findById(id).orElseThrow(() -> notFound(id)));
    }

    @Transactional
    public PromotionView create(@Valid PromotionUpsertDTO dto) {
        var p = Promotion.builder()
                .name(dto.name())
                .priority(dto.priority())
                .active(dto.active())
                .combiningMode(dto.combiningMode())
                .startAt(dto.startAt())
                .endAt(dto.endAt())
                .urlImage(dto.urlImage())
                .whenJson(om.valueToTree(dto.when()))
                .actionJson(om.valueToTree(dto.action()))
                .build();

        // Upsert DTO is already validated (including @ValidPeriod), but persisting can
        // still violate constraints.
        Promotion saved = repo.save(p);
        return toView(saved);
    }

    @Transactional
    public PromotionView replace(Long id, @Valid PromotionUpsertDTO dto) {
        var p = repo.findById(id).orElseThrow(() -> notFound(id));
        p.setName(dto.name());
        p.setPriority(dto.priority());
        p.setActive(dto.active());
        p.setCombiningMode(dto.combiningMode());
        p.setStartAt(dto.startAt());
        p.setEndAt(dto.endAt());
        p.setUrlImage(dto.urlImage());
        p.setWhenJson(om.valueToTree(dto.when()));
        p.setActionJson(om.valueToTree(dto.action()));

        Promotion saved = repo.save(p); // DataIntegrityViolationException bubble -> 409 via global handler
        return toView(saved);
    }

    @Transactional
    public PromotionView patch(Long id, PromotionPatchDTO patch) {
        var p = repo.findById(id).orElseThrow(() -> notFound(id));

        apply(patch.name(), p::setName);
        apply(patch.priority(), p::setPriority);
        apply(patch.active(), p::setActive);
        apply(patch.combiningMode(), p::setCombiningMode);
        apply(patch.startAt(), p::setStartAt);
        apply(patch.endAt(), p::setEndAt);
        apply(patch.urlImage(), p::setUrlImage);

        // when/action are stored as JSON; we only touch them if the field was sent
        if (!isUndefined(patch.when())) {
            var w = patch.when().orElse(null); // may be null if client sent {"when": null}
            p.setWhenJson(w == null ? null : om.valueToTree(w));
        }
        if (!isUndefined(patch.action())) {
            var a = patch.action().orElse(null);
            p.setActionJson(a == null ? null : om.valueToTree(a));
        }

        // Cross-field business rule AFTER merge (PATCH semantics)
        validatePeriod(p.getStartAt(), p.getEndAt());

        Promotion saved = repo.save(p); // let DataIntegrityViolationException bubble -> 409 via global handler
        return toView(saved);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id))
            throw notFound(id);
        
        // Get promotion before deletion to delete its image
        Promotion promo = repo.findById(id).orElseThrow(() -> notFound(id));
        if (promo.getUrlImage() != null && !promo.getUrlImage().isEmpty()) {
            imageService.deleteImageFromUrl(promo.getUrlImage());
        }
        
        repo.deleteById(id);
    }

    // ---- domain/cross-field ----

    /**
     * Enforces endAt >= startAt. For PATCH we call this after applying changes.
     * Throws DomainValidationException -> handled as 422 problem+json by the global
     * handler.
     */
    private static void validatePeriod(OffsetDateTime start, OffsetDateTime end) {
        if (start == null || end == null)
            return; // presence is enforced by DTO constraints for POST/PUT
        if (end.isBefore(start)) {
            throw new DomainValidationException(
                    "Invalid period",
                    List.of(Map.of(
                            "field", "endAt",
                            "message", "endAt must be on or after startAt",
                            "code", "DateOrder")));
        }
    }

    // ---- mapping helpers ----

    private PromotionView toView(Promotion p) {
        var when = om.convertValue(p.getWhenJson(), Expr.class);
        var action = om.convertValue(p.getActionJson(), Action.class);
        return new PromotionView(
                p.getId(), p.getName(), p.getPriority(), p.isActive(), p.getCombiningMode(),
                p.getStartAt(), p.getEndAt(), p.getUrlImage(), when, action);
    }

    private static ResponseStatusException notFound(Long id) {
        return new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Promotion %d not found".formatted(id));
    }

    private static <T> boolean isUndefined(JsonNullable<T> v) {
        // undefined (omitted) => not present
        return v == null || !v.isPresent();
    }

    private static <T> void apply(JsonNullable<T> v, java.util.function.Consumer<T> setter) {
        if (isUndefined(v))
            return; // field omitted -> leave as-is
        setter.accept(v.orElse(null)); // field present -> set (possibly null)
    }
}

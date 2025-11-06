package ar.uba.fi.ingsoft1.product_example.promotions;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.openapitools.jackson.nullable.JsonNullable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.function.Consumer;

@Service
@RequiredArgsConstructor
public class PromotionCrudService {

    private final PromotionRepository repo;
    private final ObjectMapper om;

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
                .urlImage(dto.urlImage()) // NEW
                .whenJson(om.valueToTree(dto.when()))
                .actionJson(om.valueToTree(dto.action()))
                .build();
        try {
            return toView(repo.save(p));
        } catch (DataIntegrityViolationException e) {
            throw conflict(e);
        }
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
        p.setUrlImage(dto.urlImage()); // NEW
        p.setWhenJson(om.valueToTree(dto.when()));
        p.setActionJson(om.valueToTree(dto.action()));
        try {
            return toView(repo.save(p));
        } catch (DataIntegrityViolationException e) {
            throw conflict(e);
        }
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

        // when/action are stored as JSON; only touch them if the field was sent
        if (!isUndefined(patch.when())) {
            var w = patch.when().orElse(null); // may be null if client sent {"when": null}
            p.setWhenJson(w == null ? null : om.valueToTree(w));
        }
        if (!isUndefined(patch.action())) {
            var a = patch.action().orElse(null);
            p.setActionJson(a == null ? null : om.valueToTree(a));
        }

        // Cross-field / domain validation after merge (example)
        validatePeriod(p.getStartAt(), p.getEndAt()); // throw DomainValidationException if invalid

        try {
            return toView(repo.save(p));
        } catch (DataIntegrityViolationException e) {
            throw conflict(e);
        }
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id))
            throw notFound(id);
        repo.deleteById(id);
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
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Promotion %d not found".formatted(id));
    }

    private static ResponseStatusException conflict(Exception e) {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Promotion name already exists", e);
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

        if (!isUndefined(patch.when())) {
            var w = patch.when().orElse(null);
            p.setWhenJson(w == null ? null : om.valueToTree(w));
        }
        if (!isUndefined(patch.action())) {
            var a = patch.action().orElse(null);
            p.setActionJson(a == null ? null : om.valueToTree(a));
        }

        // Cross-field / domain validation after merge (example)
        validatePeriod(p.getStartAt(), p.getEndAt()); // throw DomainValidationException if invalid

        try {
            return toView(repo.save(p));
        } catch (DataIntegrityViolationException e) {
            throw conflict(e);
        }
    }

    private static <T> boolean isUndefined(JsonNullable<T> v) {
        return v == null || v.isUndefined();
    }

    private static <T> void apply(JsonNullable<T> v, Consumer<T> setter) {
        if (isUndefined(v))
            return; // field omitted --> leave as-is
        setter.accept(v.orElse(null)); // field sent: set value (possibly null)
    }
}

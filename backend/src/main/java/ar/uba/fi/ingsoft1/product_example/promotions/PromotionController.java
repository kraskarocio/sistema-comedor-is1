package ar.uba.fi.ingsoft1.product_example.promotions;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.OffsetDateTime;
import java.util.List;

@RestController
@RequestMapping("/promotions")
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionRepository repo;
    private final ObjectMapper om;

    // List all, or only those active at ?at=ISO_INSTANT
    @GetMapping
    public List<PromotionView> list(@RequestParam(name = "at", required = false) OffsetDateTime at) {
        var promos = (at != null)
                ? repo.findActiveAt(at)
                : repo.findAll(Sort.by(Sort.Direction.DESC, "priority").and(Sort.by("id")));
        return promos.stream().map(this::toView).toList();
    }

    @GetMapping("/{id}")
    public PromotionView get(@PathVariable Long id) {
        var p = repo.findById(id).orElseThrow(() -> notFound(id));
        return toView(p);
    }

    @PostMapping
    public ResponseEntity<PromotionView> create(@Valid @RequestBody PromotionUpsertDTO dto,
            UriComponentsBuilder ucb) {
        // Validate when/action JSON against your polymorphic types
        validateDsl(dto.when(), dto.action());

        var p = new Promotion();
        p.setName(dto.name());
        p.setPriority(dto.priority());
        p.setActive(dto.active());
        p.setCombiningMode(dto.combiningMode());
        p.setStartAt(dto.startAt());
        p.setEndAt(dto.endAt());
        p.setWhenJson(dto.when());
        p.setActionJson(dto.action());

        try {
            p = repo.save(p);
        } catch (DataIntegrityViolationException e) {
            // unique name violation
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Promotion name already exists", e);
        }

        var location = ucb.path("/promotions/{id}").buildAndExpand(p.getId()).toUri();
        return ResponseEntity.created(location).body(toView(p));
    }

    @PutMapping("/{id}")
    public PromotionView replace(@PathVariable Long id, @Valid @RequestBody PromotionUpsertDTO dto) {
        validateDsl(dto.when(), dto.action());

        var p = repo.findById(id).orElseThrow(() -> notFound(id));
        p.setName(dto.name());
        p.setPriority(dto.priority());
        p.setActive(dto.active());
        p.setCombiningMode(dto.combiningMode());
        p.setStartAt(dto.startAt());
        p.setEndAt(dto.endAt());
        p.setWhenJson(dto.when());
        p.setActionJson(dto.action());

        try {
            return toView(repo.save(p));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Promotion name already exists", e);
        }
    }

    @PatchMapping("/{id}")
    public PromotionView patch(@PathVariable Long id, @RequestBody PromotionPatchDTO dto) {
        var p = repo.findById(id).orElseThrow(() -> notFound(id));

        if (dto.name() != null)
            p.setName(dto.name());
        if (dto.priority() != null)
            p.setPriority(dto.priority());
        if (dto.active() != null)
            p.setActive(dto.active());
        if (dto.combiningMode() != null)
            p.setCombiningMode(dto.combiningMode());
        if (dto.startAt() != null)
            p.setStartAt(dto.startAt());
        if (dto.endAt() != null)
            p.setEndAt(dto.endAt());

        if (dto.when() != null || dto.action() != null) {
            // validate each provided JSON
            validateDsl(dto.when() != null ? dto.when() : p.getWhenJson(),
                    dto.action() != null ? dto.action() : p.getActionJson());
            if (dto.when() != null)
                p.setWhenJson(dto.when());
            if (dto.action() != null)
                p.setActionJson(dto.action());
        }

        try {
            return toView(repo.save(p));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Promotion name already exists", e);
        }
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        if (!repo.existsById(id))
            throw notFound(id);
        repo.deleteById(id);
    }

    // ---- helpers ----

    private void validateDsl(JsonNode when,
            JsonNode action) {
        try {
            // Validate by actually binding to your sealed types; if it fails -> 400
            om.treeToValue(when, Expr.class);
            om.treeToValue(action, Action.class);
        } catch (JsonProcessingException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid promotion DSL: " + ex.getOriginalMessage(), ex);
        }
    }

    private PromotionView toView(Promotion p) {
        return new PromotionView(
                p.getId(), p.getName(), p.getPriority(), p.isActive(), p.getCombiningMode(), p.getStartAt(),
                p.getEndAt(), p.getWhenJson(), p.getActionJson());
    }

    private ResponseStatusException notFound(Long id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Promotion " + id + " not found");
    }
}

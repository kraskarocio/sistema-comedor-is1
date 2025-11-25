package ar.uba.fi.ingsoft1.product_example.combos.controller;

import ar.uba.fi.ingsoft1.product_example.combos.DTO.*;
import ar.uba.fi.ingsoft1.product_example.combos.service.ComboService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/combos")
@Validated
@RequiredArgsConstructor
@Tag(name = "Combos")
public class ComboRestController {

    private final ComboService comboService;

    @GetMapping
    public List<ComboDTO> getCombos(ComboSearchDTO filter) {
        return comboService.getCombos(filter);
    }

    @GetMapping("/pageable")
    public Page<ComboDTO> getCombosPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam Optional<String> name,
            @RequestParam Optional<Long> categoryId
    ) {
        return comboService.getCombosPaginated(page, size, sortBy, sortDir, name, categoryId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ComboDTO> getComboById(@PathVariable long id) {
        return comboService.getComboById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public ComboDTO createCombo(@NonNull @RequestBody ComboCreateDTO data) {
        return comboService.createCombo(data);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ComboDTO> updateCombo(
            @PathVariable Long id,
            @RequestBody ComboUpdateDTO updateData
    ) {
        return comboService.updateCombo(id, updateData)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCombo(@PathVariable Long id) {
        return comboService.deleteCombo(id)
                .map(combo -> ResponseEntity.noContent().<Void>build())
                .orElse(ResponseEntity.notFound().build());
    }
}

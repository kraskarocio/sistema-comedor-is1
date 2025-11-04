package ar.uba.fi.ingsoft1.product_example.combos.controller;

import ar.uba.fi.ingsoft1.product_example.combos.service.ComboService;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.*;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.data.domain.Page;
import java.util.Optional;
import java.util.List;

@RestController
@RequestMapping("/combos")
@Validated
@RequiredArgsConstructor
@Tag(name = "Combos")
public class ComboRestController {
    private final ComboService comboService;

    @GetMapping
    public List<ComboDTO> getCombo(ComboSearchDTO filter) {
        return comboService.getCombos(filter);
    }

    @GetMapping(value = "/pageable")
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
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ComboDTO createCombo(
            @NonNull @RequestBody ComboCreateDTO data
    ) {
        return comboService.createCombo(data);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ComboDTO> updateCombo(
            @PathVariable Long id,
            @RequestBody ComboUpdateDTO updateData
    ) {
        return comboService.updateCombo(id, updateData)
                .map(product -> ResponseEntity.ok(product))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCombo(@PathVariable Long id) {
        comboService.deleteCombo(id);
        return ResponseEntity.noContent().build();
    }
}

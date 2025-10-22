package ar.uba.fi.ingsoft1.product_example.combos.service;

import ar.uba.fi.ingsoft1.product_example.common.exception.DuplicatedProductException;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.*;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@Transactional
@RequiredArgsConstructor
public class ComboService {

    private final ComboRepository comboRepository;
    private final ProductRepository productRepository;

    public List<ComboDTO> getCombos(ComboSearchDTO filter) {
        return comboRepository
                .findByNameContaining(filter.name().orElse(""))
                .stream()
                .map(ComboDTO::new)
                .toList();
    }

    public Optional<ComboDTO> getComboById(long id) {
        return comboRepository.findById(id).map(ComboDTO::new);
    }

    public Page<ComboDTO> getCombosPaginated(int page, int size, String sortBy, String sortDir, Optional<String> name) {
        Sort sort = sortDir.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);
        String nameFilter = name.orElse("");

        return comboRepository.findByNameContainingIgnoreCase(nameFilter, pageable)
                .map(ComboDTO::new);
    }


    public ComboDTO createCombo(ComboCreateDTO data) throws DuplicatedProductException {
        var combo = comboRepository.save(data.asCombo());
        comboRepository.flush();
        List<ComboCreateDTO.ComboProductCreateRequest> products = data.products();
				addProductToCombo(combo, products);
        comboRepository.flush();
        return new ComboDTO(combo);
    }

    private void addProductToCombo(Combo combo, List<ComboCreateDTO.ComboProductCreateRequest> products) throws DuplicatedProductException {
        if (products == null || products.isEmpty()) return;
        Set<Long> seenProductIds = new HashSet<>();

        for (var productRequest : products) {

            if (productRequest == null || productRequest.productId() == null) continue;
            Long productId = productRequest.productId();
            if (!seenProductIds.add(productId)) {
                throw new DuplicatedProductException(productId);
            }
            productRepository.findById(productRequest.productId())
                    .ifPresent(product -> {
                        var comboProduct = new ComboProduct(
                                combo,
                                product,
                                    productRequest.quantity()
                            );
                            combo.getComboProducts().add(comboProduct);
                        });
            }            
        }


    public Optional<ComboDTO> updateCombo(Long id, ComboUpdateDTO update) throws DuplicatedProductException {
        return comboRepository.findById(id)
                .map( combo -> {
									update.applyTo(combo);
									update.products().ifPresent( products -> {
										combo.getComboProducts().clear();
										addProductToCombo(combo, products);
									});
									return comboRepository.save(combo);
								})
                .map(ComboDTO::new);
    }

    public void deleteCombo(Long id) {
        comboRepository.deleteById(id);
    }
}

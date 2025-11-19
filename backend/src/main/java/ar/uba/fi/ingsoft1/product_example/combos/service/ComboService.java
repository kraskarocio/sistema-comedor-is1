package ar.uba.fi.ingsoft1.product_example.combos.service;

import ar.uba.fi.ingsoft1.product_example.common.PaginationUtils;
import ar.uba.fi.ingsoft1.product_example.common.SearchCriteriaDTO;
import ar.uba.fi.ingsoft1.product_example.common.PaginationUtils;
import ar.uba.fi.ingsoft1.product_example.common.SearchCriteriaDTO;
import ar.uba.fi.ingsoft1.product_example.common.exception.DuplicatedProductException;
import ar.uba.fi.ingsoft1.product_example.common.services.ImageService;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.*;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;
import ar.uba.fi.ingsoft1.product_example.category.CategoryRepository;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
    private final CategoryRepository categoryRepository;
    private final ImageService imageService;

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

    public Page<ComboDTO> getCombosPaginated(
            int page,
            int size,
            String sortBy,
            String sortDir,
            Optional<String> name,
            Optional<Long> categoryId
    ) {
    public Page<ComboDTO> getCombosPaginated(
            int page,
            int size,
            String sortBy,
            String sortDir,
            Optional<String> name,
            Optional<Long> categoryId
    ) {
        SearchCriteriaDTO searchCriteria = new SearchCriteriaDTO(name, categoryId);
        return PaginationUtils.getPaginatedResults(
                comboRepository,
                ComboDTO::new,
                page,
                size,
                sortBy,
                sortDir,
                searchCriteria
        );
    }

    public ComboDTO createCombo(ComboCreateDTO data) throws DuplicatedProductException {
        var combo = comboRepository.save(data.asCombo());
        addProductsToCombo(combo, data.products());
        addProductsToCombo(combo, data.products());
        addCategoriesToCombo(combo, data.categoryIds());
        return new ComboDTO(combo);
    }

    private void addProductsToCombo(Combo combo, List<ComboProductCreateRequestDTO> products)
            throws DuplicatedProductException {
    private void addProductsToCombo(Combo combo, List<ComboProductCreateRequestDTO> products)
            throws DuplicatedProductException {
        if (products == null || products.isEmpty()) return;


        Set<Long> seenProductIds = new HashSet<>();

        for (var productRequest : products) {
            if (productRequest == null || productRequest.productId() == null) continue;


            Long productId = productRequest.productId();
            if (!seenProductIds.add(productId)) {
                throw new DuplicatedProductException(productId);
            }

            productRepository.findById(productId).ifPresent(product -> {
                var comboProduct = new ComboProduct(combo, product, productRequest.quantity());
                combo.getComboProducts().add(comboProduct);
            });
        }
    }

            productRepository.findById(productId).ifPresent(product -> {
                var comboProduct = new ComboProduct(combo, product, productRequest.quantity());
                combo.getComboProducts().add(comboProduct);
            });
        }
    }

    private void addCategoriesToCombo(Combo combo, List<Long> categoryIds) {
        if (categoryIds == null || categoryIds.isEmpty()) return;

        categoryIds.forEach(categoryId ->
                categoryRepository.findById(categoryId)
                        .ifPresent(category -> combo.getCategories().add(category))
        );

        categoryIds.forEach(categoryId ->
                categoryRepository.findById(categoryId)
                        .ifPresent(category -> combo.getCategories().add(category))
        );
    }

    public Optional<ComboDTO> updateCombo(Long id, ComboUpdateDTO update)
            throws DuplicatedProductException {
    public Optional<ComboDTO> updateCombo(Long id, ComboUpdateDTO update)
            throws DuplicatedProductException {
        return comboRepository.findById(id)
                .map(combo -> {
                    update.applyTo(combo);

                    update.products().ifPresent(products -> {
                        combo.getComboProducts().clear();
                        addProductsToCombo(combo, products);
                    });

                    update.categoryIds().ifPresent(categoryIds -> {
                        combo.getCategories().clear();
                        addCategoriesToCombo(combo, categoryIds);
                    });

                    return comboRepository.save(combo);
                })
                .map(combo -> {
                    update.applyTo(combo);

                    update.products().ifPresent(products -> {
                        combo.getComboProducts().clear();
                        addProductsToCombo(combo, products);
                    });

                    update.categoryIds().ifPresent(categoryIds -> {
                        combo.getCategories().clear();
                        addCategoriesToCombo(combo, categoryIds);
                    });

                    return comboRepository.save(combo);
                })
                .map(ComboDTO::new);
    }


    public Optional<ComboDTO> deleteCombo(Long id) {
        return comboRepository.findById(id)
                .map(existing -> {
                    // Delete associated image from Supabase if exists
                    if (existing.getUrlImage() != null && !existing.getUrlImage().isEmpty()) {
                        imageService.deleteImageFromUrl(existing.getUrlImage());
                    }
                    comboRepository.delete(existing);
                    return new ComboDTO(existing);
                });
    }


}

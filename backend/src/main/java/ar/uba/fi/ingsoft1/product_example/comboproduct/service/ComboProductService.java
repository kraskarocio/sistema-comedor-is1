package ar.uba.fi.ingsoft1.product_example.comboproduct.service;

import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProductId;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.DTO.ComboProductUpdateDTO;
import ar.uba.fi.ingsoft1.product_example.comboproduct.ComboProductRepository;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
@RequiredArgsConstructor
public class ComboProductService {
    
    private final ComboProductRepository comboProductRepository;
    private final ComboRepository comboRepository;
    private final ProductRepository productRepository;
    
    public List<ComboProductDTO> getAllComboProducts() {
        return comboProductRepository.findAll()
                .stream()
                .map(ComboProductDTO::new)
                .toList();
    }
    
    public List<ComboProductDTO> getProductsByComboId(Long comboId) {
        return comboProductRepository.findByComboId(comboId)
                .stream()
                .map(ComboProductDTO::new)
                .toList();
    }
    
    public List<ComboProductDTO> getCombosByProductId(Long productId) {
        return comboProductRepository.findByProductId(productId)
                .stream()
                .map(ComboProductDTO::new)
                .toList();
    }
    
    public Optional<ComboProductDTO> addProductToCombo(ComboProductCreateDTO data) {
        return comboRepository.findById(data.comboId())
                .flatMap(combo -> productRepository.findById(data.productId())
                        .map(product -> {
                            var comboProduct = new ComboProduct(
                                    combo, product, data.quantity()
                            );
                            return new ComboProductDTO(
                                    comboProductRepository.save(comboProduct)
                            );
                        }));
    }
    
    public Optional<ComboProductDTO> updateComboProduct(
            Long comboId, 
            Long productId, 
            ComboProductUpdateDTO update) {
        
        var id = new ComboProductId(comboId, productId);
        return comboProductRepository.findById(id)
                .map(update::applyTo)
                .map(comboProductRepository::save)
                .map(ComboProductDTO::new);
    }
    
    public boolean removeProductFromCombo(Long comboId, Long productId) {
        var id = new ComboProductId(comboId, productId);
        return comboProductRepository.findById(id)
                .map(comboProduct -> {
                    comboProductRepository.delete(comboProduct);
                    return true;
                })
                .orElse(false);
    }
}

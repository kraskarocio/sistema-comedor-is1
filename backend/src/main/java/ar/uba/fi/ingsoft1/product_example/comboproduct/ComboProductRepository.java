package ar.uba.fi.ingsoft1.product_example.comboproduct;

import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProduct;
import ar.uba.fi.ingsoft1.product_example.comboproduct.domain.ComboProductId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComboProductRepository extends JpaRepository<ComboProduct, ComboProductId> {
    List<ComboProduct> findByComboId(Long comboId);
    List<ComboProduct> findByProductId(Long productId);
}

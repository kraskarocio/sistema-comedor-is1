package ar.uba.fi.ingsoft1.product_example.combos;

import org.springframework.data.jpa.repository.JpaRepository;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;

public interface ComboRepository extends JpaRepository<Combo, Long>, JpaSpecificationExecutor<Combo> {
    // Stringly-typed generated query, see
    // https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html
    List<Combo> findByNameContaining(String namePart);
    void deleteById(Long id);
    Page<Combo> findByNameContainingIgnoreCase(String namePart, Pageable pageable);
}

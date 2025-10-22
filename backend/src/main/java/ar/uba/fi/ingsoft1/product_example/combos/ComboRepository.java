package ar.uba.fi.ingsoft1.product_example.combos;

import org.springframework.data.jpa.repository.JpaRepository;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;

import java.util.List;

public interface ComboRepository extends JpaRepository<Combo, Long> {
    // Stringly-typed generated query, see
    // https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html
    List<Combo> findByNameContaining(String namePart);
    void deleteById(Long id);
}

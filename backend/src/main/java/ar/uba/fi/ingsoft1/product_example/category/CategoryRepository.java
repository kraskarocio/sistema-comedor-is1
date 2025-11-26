package ar.uba.fi.ingsoft1.product_example.category;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import ar.uba.fi.ingsoft1.product_example.category.domain.Category;


public interface CategoryRepository extends JpaRepository<Category, Long>, JpaSpecificationExecutor<Category> {
    List<Category> findByNameContaining(String namePart);
    void deleteById(Long id);
    Page<Category> findByNameContainingIgnoreCase(String namePart, Pageable pageable);
    boolean existsByName(String name);
    Optional<Category> findByName(String name);
    List<Category> findAll();
}

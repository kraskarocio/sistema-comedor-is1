package ar.uba.fi.ingsoft1.product_example.products;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import ar.uba.fi.ingsoft1.product_example.products.domain.Product;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    // Stringly-typed generated query, see
    // https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html
    List<Product> findByNameContaining(String namePart);
    //List<Product> findAllById(List<Long> ids);
    void deleteById(Long id);
    Page<Product> findByNameContainingIgnoreCase(String namePart, Pageable pageable);
}

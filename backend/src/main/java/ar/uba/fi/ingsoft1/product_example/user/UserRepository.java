package ar.uba.fi.ingsoft1.product_example.user;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    List<User> findByRole(String role);
    Page<User> findByRole(String role, Pageable pageable);
    Optional<User> findById(Long id);
    Page<User> findById(Long id, Pageable pageable);
    void deleteById(Long id);

}

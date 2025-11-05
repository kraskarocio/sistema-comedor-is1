package ar.uba.fi.ingsoft1.product_example.common;

import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import jakarta.persistence.criteria.Predicate;

public class PaginationUtils {

    public static <E, D> Page<D> getPaginatedResults(
            JpaSpecificationExecutor<E> repository,
            Function<E, D> mapper,
            int page,
            int size,
            String sortBy,
            String sortDir,
            SearchCriteriaDTO search
    ) {
        Sort sort = sortDir.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Specification<E> spec = buildSpecification(search);

        return repository.findAll(spec, pageable).map(mapper);
    }

    private static <Entity> Specification<Entity> buildSpecification(SearchCriteriaDTO search) {
        return (root, query, builder) -> {
            List<Predicate> predicates = new ArrayList<>();

            search.name().ifPresent(name -> {
                String nameFilter = "%" + name.toLowerCase() + "%";
                predicates.add(builder.like(builder.lower(root.get("name")), nameFilter));
            });
            
            search.categoryId().ifPresent(categoryId -> {
                predicates.add(builder.equal(root.join("categories").get("id"), categoryId));
            });

            if (predicates.isEmpty()) {
                return builder.conjunction();
            }

            return builder.and(predicates.toArray(new Predicate[0]));
        };
    }
}

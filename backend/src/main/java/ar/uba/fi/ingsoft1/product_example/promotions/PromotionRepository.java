package ar.uba.fi.ingsoft1.product_example.promotions;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.List;

public interface PromotionRepository extends JpaRepository<Promotion, Long> {

    @Query("""
              select p from Promotion p
              where p.active = true
                and (p.startAt is null or p.startAt <= :now)
                and (p.endAt   is null or p.endAt   >= :now)
              order by p.priority desc, p.id asc
            """)
    List<Promotion> findActiveAt(@Param("now") OffsetDateTime now);
}

package ar.uba.fi.ingsoft1.product_example.promotions;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;

@Entity
@Getter
@Setter
//@NoArgsConstructor(access = AccessLevel.PROTECTED)
//@AllArgsConstructor(access = AccessLevel.PRIVATE)
//@Builder(toBuilder = true)
@EqualsAndHashCode(of = "id") // avoids including JSON fields or relations
@ToString(exclude = { "whenJson", "actionJson" })
public class Promotion {

    @Id
    @GeneratedValue
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false)
    private int priority;

    @Column(nullable = false)
    private boolean active;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private CombiningMode combiningMode = CombiningMode.NORMAL; // EXCLUSIVE | NORMAL | STACKABLE

    private OffsetDateTime startAt;
    private OffsetDateTime endAt;

    @Column(name = "url_image", columnDefinition = "TEXT")
    private String urlImage;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb", nullable = false)
    private JsonNode whenJson;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb", nullable = false)
    private JsonNode actionJson;

    // No cross-field validator needed anymore — the enum encodes valid states.
}

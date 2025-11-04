package ar.uba.fi.ingsoft1.product_example.category.DTO;
import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
import jakarta.validation.constraints.NotBlank;
import org.springframework.validation.annotation.Validated;
public record CategoryCreateDTO(
        @Validated @NotBlank String name
) {
    public Category asCategory() {
        return new Category(this.name);
    }
}

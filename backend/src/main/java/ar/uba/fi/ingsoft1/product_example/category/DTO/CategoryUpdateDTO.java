package ar.uba.fi.ingsoft1.product_example.category.DTO;
import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
import java.util.Optional;

public record CategoryUpdateDTO(
        Optional<String> name
) {
    public Category applyTo(Category category) {
        name.ifPresent(category::setName);
        return category;
    }
}

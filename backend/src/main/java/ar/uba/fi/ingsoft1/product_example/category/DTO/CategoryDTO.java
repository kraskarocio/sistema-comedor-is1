package ar.uba.fi.ingsoft1.product_example.category.DTO;
import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
public record CategoryDTO(
        Long id,
        String name
) {
    public CategoryDTO(Category category) {
        this(category.getId(), category.getName());
    }
}


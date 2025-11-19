package ar.uba.fi.ingsoft1.product_example.common;

import java.util.Optional;

public record SearchCriteriaDTO(
    Optional<String> name,
    Optional<Long> categoryId
) {}
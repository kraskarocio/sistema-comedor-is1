package ar.uba.fi.ingsoft1.product_example.products;

record ProductDTO(
        long id,
        String name,
        String description,
        String urlImage,
        Double price,
        Integer stock
) {
    public ProductDTO(Product product) {
        this(product.getId(), product.getName(), product.getDescription(), product.getUrlImage(), product.getPrice(), product.getStock());
    }
}

package ar.uba.fi.ingsoft1.product_example.products;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Product {

        @Id
        @GeneratedValue
        private Long id;

        @NotBlank(message = "Name cannot be empty.") 
        @Column(unique = true, nullable = false)
        private String name;

        private String description;

        private String urlImage;

        @NotNull(message = "Price cannot be null")
        @DecimalMin(value = "0.0", inclusive = false, message = "Price must be more than 0.")
        @Column(nullable = false)
        private Double price;

        private Integer stock;

        public Product(String name, String description, String urlImage, Double price, Integer stock) {
                this.name = name;
                this.description = description;
                this.urlImage = urlImage;
                this.price = price;
                this.stock = stock;
        }
}

package ar.uba.fi.ingsoft1.product_example;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.ExternalDocumentation;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@OpenAPIDefinition(info = @Info(title = "G7 Project API", version = "1.0", description = "API for the ordering and promotions system."), externalDocs = @ExternalDocumentation(description = "Full system report (PDF)", url = "https://drive.google.com/file/d/13S-pM-1e7yP0NPozNXisQeWVhQRFZQw0/view?usp=drive_link"))
@SpringBootApplication
public class ProductExampleApplication {

    public static void main(String[] args) {
        SpringApplication.run(ProductExampleApplication.class, args);
    }
}

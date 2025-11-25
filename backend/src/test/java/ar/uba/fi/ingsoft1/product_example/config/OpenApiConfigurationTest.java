package ar.uba.fi.ingsoft1.product_example.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class OpenApiConfigurationTest {

    @Test
    void openApiConfiguration_CanBeInstantiated() {
        OpenApiConfiguration config = new OpenApiConfiguration();
        assertNotNull(config);
    }

    @Test
    void openApiConfiguration_MultipleInstances() {
        OpenApiConfiguration config1 = new OpenApiConfiguration();
        OpenApiConfiguration config2 = new OpenApiConfiguration();
        assertNotNull(config1);
        assertNotNull(config2);
    }

    @Test
    void openApiConfiguration_ExistsInConfigPackage() {
        assertTrue(OpenApiConfiguration.class.getName().contains("config"));
    }
}

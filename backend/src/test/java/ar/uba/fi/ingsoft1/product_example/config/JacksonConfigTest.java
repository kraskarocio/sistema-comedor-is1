package ar.uba.fi.ingsoft1.product_example.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JacksonConfigTest {

    @Test
    void jacksonConfig_CanBeInstantiated() {
        JacksonConfig jacksonConfig = new JacksonConfig();
        assertNotNull(jacksonConfig);
    }

    @Test
    void jacksonConfig_MultipleInstances() {
        JacksonConfig config1 = new JacksonConfig();
        JacksonConfig config2 = new JacksonConfig();
        assertNotNull(config1);
        assertNotNull(config2);
    }

    @Test
    void jacksonConfig_ExistsInConfigPackage() {
        assertTrue(JacksonConfig.class.getName().contains("config"));
    }
}

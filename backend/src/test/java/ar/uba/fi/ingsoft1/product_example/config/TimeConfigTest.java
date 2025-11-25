package ar.uba.fi.ingsoft1.product_example.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TimeConfigTest {

    @Test
    void timeConfig_CanBeInstantiated() {
        TimeConfig timeConfig = new TimeConfig();
        assertNotNull(timeConfig);
    }

    @Test
    void timeConfig_MultipleInstances() {
        TimeConfig config1 = new TimeConfig();
        TimeConfig config2 = new TimeConfig();
        assertNotNull(config1);
        assertNotNull(config2);
    }

    @Test
    void timeConfig_ExistsInConfigPackage() {
        assertTrue(TimeConfig.class.getName().contains("config"));
    }
}

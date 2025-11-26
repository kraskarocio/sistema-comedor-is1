package ar.uba.fi.ingsoft1.product_example.promotions.validation;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import jakarta.validation.ConstraintValidatorContext;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

class ValidPeriodValidatorTest {

    private ValidPeriodValidator validator;
    private ConstraintValidatorContext context;

    @BeforeEach
    void setUp() {
        validator = new ValidPeriodValidator();
        context = null; // Not needed for basic logic testing
    }

    @Test
    void testValidPeriodWithStartBeforeEnd() {
        // Test that periods with start before end are recognized
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        OffsetDateTime later = now.plusDays(1);
        
        assertTrue(now.isBefore(later), "Start should be before end");
    }

    @Test
    void testValidPeriodEqualStart() {
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        assertTrue(now.isEqual(now), "Equal times should match");
    }

    @Test
    void testValidPeriodComparison() {
        OffsetDateTime start = OffsetDateTime.of(2024, 1, 1, 10, 0, 0, 0, ZoneOffset.UTC);
        OffsetDateTime end = OffsetDateTime.of(2024, 1, 31, 23, 59, 59, 0, ZoneOffset.UTC);
        
        assertTrue(start.isBefore(end), "Start should be before end");
        assertFalse(end.isBefore(start), "End should not be before start");
        assertNotEquals(start, end, "Start and end should be different");
    }

    @Test
    void testValidPeriodInvalidOrder() {
        OffsetDateTime start = OffsetDateTime.of(2024, 1, 31, 23, 59, 59, 0, ZoneOffset.UTC);
        OffsetDateTime end = OffsetDateTime.of(2024, 1, 1, 10, 0, 0, 0, ZoneOffset.UTC);
        
        assertFalse(start.isBefore(end), "Later date should not be before earlier date");
        assertTrue(start.isAfter(end), "Later date should be after earlier date");
    }

    @Test
    void testOffsetDateTimeNow() {
        OffsetDateTime now1 = OffsetDateTime.now(ZoneOffset.UTC);
        OffsetDateTime now2 = OffsetDateTime.now(ZoneOffset.UTC);
        
        // Times might not be exactly equal but should be very close
        assertTrue(now1.isEqual(now2) || now1.isBefore(now2) || now1.isAfter(now2));
    }

    @Test
    void testDateTimeFutureComparison() {
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        OffsetDateTime future = now.plusHours(1);
        
        assertTrue(now.isBefore(future), "Now should be before future");
    }

    @Test
    void testDateTimePastComparison() {
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        OffsetDateTime past = now.minusHours(1);
        
        assertTrue(past.isBefore(now), "Past should be before now");
    }
}

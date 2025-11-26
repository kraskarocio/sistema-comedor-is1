package ar.uba.fi.ingsoft1.product_example.brands;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BrandServiceTest {

    @Mock
    private BrandRepository brandRepository;

    @InjectMocks
    private BrandService brandService;

    private Brand brand1;
    private Brand brand2;

    @BeforeEach
    void setup() {
        brand1 = new Brand("Nike");
        brand1.setId(1L);
        brand2 = new Brand("Adidas");
        brand2.setId(2L);
    }

    @Test
    void getBrands_ReturnsAllBrands() {
        when(brandRepository.findAll()).thenReturn(List.of(brand1, brand2));

        List<BrandDTO> result = brandService.getBrands();

        assertEquals(2, result.size());
        assertEquals("Nike", result.get(0).name());
        assertEquals("Adidas", result.get(1).name());
        verify(brandRepository).findAll();
    }

    @Test
    void getBrands_EmptyList() {
        when(brandRepository.findAll()).thenReturn(List.of());

        List<BrandDTO> result = brandService.getBrands();

        assertTrue(result.isEmpty());
        verify(brandRepository).findAll();
    }

    @Test
    void getBrandById_Found() {
        when(brandRepository.findById(1L)).thenReturn(Optional.of(brand1));

        Optional<BrandDTO> result = brandService.getBrandById(1L);

        assertTrue(result.isPresent());
        assertEquals("Nike", result.get().name());
        assertEquals(1L, result.get().id());
        verify(brandRepository).findById(1L);
    }

    @Test
    void getBrandById_NotFound() {
        when(brandRepository.findById(99L)).thenReturn(Optional.empty());

        Optional<BrandDTO> result = brandService.getBrandById(99L);

        assertFalse(result.isPresent());
        verify(brandRepository).findById(99L);
    }

    @Test
    void createBrand_Successfully() {
        BrandCreateDTO createDTO = new BrandCreateDTO("Puma");
        when(brandRepository.save(any(Brand.class))).thenReturn(brand1);

        BrandDTO result = brandService.createBrand(createDTO);

        assertNotNull(result);
        assertEquals(1L, result.id());
        assertEquals("Nike", result.name());
        verify(brandRepository).save(any(Brand.class));
    }

    @Test
    void createBrand_WithDifferentNames() {
        BrandCreateDTO createDTO1 = new BrandCreateDTO("Nike");
        BrandCreateDTO createDTO2 = new BrandCreateDTO("Adidas");

        when(brandRepository.save(any(Brand.class))).thenReturn(brand1);
        BrandDTO result1 = brandService.createBrand(createDTO1);
        assertEquals("Nike", result1.name());

        when(brandRepository.save(any(Brand.class))).thenReturn(brand2);
        BrandDTO result2 = brandService.createBrand(createDTO2);
        assertEquals("Adidas", result2.name());

        verify(brandRepository, times(2)).save(any(Brand.class));
    }
}

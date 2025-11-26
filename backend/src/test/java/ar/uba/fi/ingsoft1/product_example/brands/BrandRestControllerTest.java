package ar.uba.fi.ingsoft1.product_example.brands;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BrandRestControllerTest {

    @Mock
    private BrandService brandService;

    @InjectMocks
    private BrandRestController brandRestController;

    private BrandDTO brandDTO1;
    private BrandDTO brandDTO2;
    private BrandCreateDTO brandCreateDTO;

    @BeforeEach
    void setup() {
        brandDTO1 = new BrandDTO(1L, "Nike");
        brandDTO2 = new BrandDTO(2L, "Adidas");
        brandCreateDTO = new BrandCreateDTO("Puma");
    }

    @Test
    void getBrands_ReturnsListOfBrands() {
        when(brandService.getBrands()).thenReturn(List.of(brandDTO1, brandDTO2));

        List<BrandDTO> result = brandRestController.getBrands();

        assertEquals(2, result.size());
        assertEquals("Nike", result.get(0).name());
        assertEquals("Adidas", result.get(1).name());
        verify(brandService).getBrands();
    }

    @Test
    void getBrands_EmptyList() {
        when(brandService.getBrands()).thenReturn(List.of());

        List<BrandDTO> result = brandRestController.getBrands();

        assertTrue(result.isEmpty());
        verify(brandService).getBrands();
    }

    @Test
    void getBrandById_Found() {
        when(brandService.getBrandById(1L)).thenReturn(Optional.of(brandDTO1));

        ResponseEntity<BrandDTO> result = brandRestController.getBrandById(1L);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertEquals("Nike", result.getBody().name());
        assertEquals(1L, result.getBody().id());
        verify(brandService).getBrandById(1L);
    }

    @Test
    void getBrandById_NotFound() {
        when(brandService.getBrandById(99L)).thenReturn(Optional.empty());

        ResponseEntity<BrandDTO> result = brandRestController.getBrandById(99L);

        assertEquals(HttpStatus.NOT_FOUND, result.getStatusCode());
        assertNull(result.getBody());
        verify(brandService).getBrandById(99L);
    }

    @Test
    void createBrand_Successfully() {
        when(brandService.createBrand(any(BrandCreateDTO.class))).thenReturn(brandDTO1);

        BrandDTO result = brandRestController.createBrand(brandCreateDTO);

        assertNotNull(result);
        assertEquals(1L, result.id());
        assertEquals("Nike", result.name());
        verify(brandService).createBrand(any(BrandCreateDTO.class));
    }

    @Test
    void createBrand_MultipleCreations() {
        when(brandService.createBrand(any(BrandCreateDTO.class)))
                .thenReturn(brandDTO1)
                .thenReturn(brandDTO2);

        BrandDTO result1 = brandRestController.createBrand(new BrandCreateDTO("Nike"));
        BrandDTO result2 = brandRestController.createBrand(new BrandCreateDTO("Adidas"));

        assertEquals("Nike", result1.name());
        assertEquals("Adidas", result2.name());
        verify(brandService, times(2)).createBrand(any(BrandCreateDTO.class));
    }
}

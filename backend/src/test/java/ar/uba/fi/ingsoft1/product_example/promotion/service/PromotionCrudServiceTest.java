package ar.uba.fi.ingsoft1.product_example.promotion.service;

import ar.uba.fi.ingsoft1.product_example.promotions.*;
import ar.uba.fi.ingsoft1.product_example.promotions.CombiningMode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.openapitools.jackson.nullable.JsonNullable;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PromotionCrudServiceTest {

    @Mock
    private PromotionRepository promotionRepository;

    @Mock
    private ObjectMapper objectMapper;

    @InjectMocks
    private PromotionCrudService promotionCrudService;

    private Promotion promotion1;

    @BeforeEach
    void setup() {
        promotion1 = Promotion.builder()
                .id(1L)
                .name("Promo 1")
                .priority(1)
                .active(true)
                .combiningMode(CombiningMode.NORMAL)
                .startAt(OffsetDateTime.now().minusDays(1))
                .endAt(OffsetDateTime.now().plusDays(1))
                .build();
    }

    @Test
    void getPromotion_Existing() {
        when(promotionRepository.findById(1L)).thenReturn(Optional.of(promotion1));

        PromotionView result = promotionCrudService.get(1L);

        assertEquals("Promo 1", result.name());
    }

    @Test
    void getPromotion_NotFound() {
        when(promotionRepository.findById(999L)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> promotionCrudService.get(999L));
        assertEquals(404, ex.getStatusCode().value());
    }

    @Test
    void createPromotion_Successfully() {
        PromotionUpsertDTO dto = new PromotionUpsertDTO(
                "Promo 1",
                1,
                true,
                CombiningMode.NORMAL,
                OffsetDateTime.now(),
                OffsetDateTime.now().plusDays(1),
                null,
                null,
                null
        );

        when(promotionRepository.save(any(Promotion.class))).thenReturn(promotion1);
        when(objectMapper.valueToTree(any())).thenReturn(null);

        PromotionView result = promotionCrudService.create(dto);

        assertEquals("Promo 1", result.name());
        verify(promotionRepository).save(any(Promotion.class));
    }

    @Test
    void patchPromotion_UpdatesFields() {
        PromotionPatchDTO patch = new PromotionPatchDTO(
                JsonNullable.of("Promo PATCH"),
                JsonNullable.undefined(),
                JsonNullable.undefined(),
                JsonNullable.undefined(),
                JsonNullable.undefined(),
                JsonNullable.undefined(),
                JsonNullable.undefined(),
                JsonNullable.undefined(),
                JsonNullable.undefined()
        );

        when(promotionRepository.findById(1L)).thenReturn(Optional.of(promotion1));
        when(promotionRepository.save(any(Promotion.class))).thenReturn(promotion1);

        PromotionView result = promotionCrudService.patch(1L, patch);

        assertEquals("Promo PATCH", result.name());
        verify(promotionRepository).save(any(Promotion.class));
    }

   @Test
    void deletePromotion_Existing() {
        when(promotionRepository.existsById(1L)).thenReturn(true);
        when(promotionRepository.findById(1L)).thenReturn(Optional.of(promotion1));

        promotionCrudService.delete(1L);

        verify(promotionRepository).deleteById(1L);
    }


    @Test
    void deletePromotion_NotExisting() {
        when(promotionRepository.existsById(999L)).thenReturn(false);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> promotionCrudService.delete(999L));
        assertEquals(404, ex.getStatusCode().value());
    }
}

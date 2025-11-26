package ar.uba.fi.ingsoft1.product_example.promotions.service;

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
import org.springframework.data.domain.Sort;
import org.springframework.web.server.ResponseStatusException;

import ar.uba.fi.ingsoft1.product_example.promotions.errors.DomainValidationException;
import ar.uba.fi.ingsoft1.product_example.fixtures.ExprFixture;
import ar.uba.fi.ingsoft1.product_example.common.services.ImageService;

import java.time.OffsetDateTime;
import java.util.List;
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

		@Mock
		private ImageService imageService;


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
				promotion1.setUrlImage(null);
        when(promotionRepository.existsById(1L)).thenReturn(true);
        when(promotionRepository.findById(1L)).thenReturn(Optional.of(promotion1));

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

		@Test
		void replacePromotion_Existing() {
        PromotionUpsertDTO dto = new PromotionUpsertDTO(
                "Promo 2",
                1,
                true,
                CombiningMode.NORMAL,
                OffsetDateTime.now(),
                OffsetDateTime.now().plusDays(1),
                null,
                null,
                null
        );

				when(promotionRepository.findById(1L)).thenReturn(Optional.of(promotion1));
				when(promotionRepository.save(any())).thenReturn(promotion1);
				when(objectMapper.valueToTree(any())).thenReturn(null);

				var res = promotionCrudService.replace(1L, dto);

				assertEquals(dto.name(), res.name());
				verify(promotionRepository).save(any(Promotion.class));
		}

		@Test
		void replacePromotion_NotFound() {
				when(promotionRepository.findById(99L)).thenReturn(Optional.empty());
				assertThrows(ResponseStatusException.class,
						 () -> promotionCrudService.replace(99L, mock(PromotionUpsertDTO.class)));
		}

		@Test
		void list_WithTimestamp() {
				var now = OffsetDateTime.now();
				when(promotionRepository.findActiveAt(now)).thenReturn(List.of(promotion1));
				var result = promotionCrudService.list(Optional.of(now));
				assertEquals(1, result.size());
		}

		@Test
		void list_WithoutTimestamp() {
				when(promotionRepository.findAll(any(Sort.class))).thenReturn(List.of(promotion1));
				var result = promotionCrudService.list(Optional.empty());
				assertEquals(1, result.size());
		}

		@Test
		void patchPromotion_InvalidPeriod_Throws() {
				promotion1.setStartAt(OffsetDateTime.now());
				promotion1.setEndAt(OffsetDateTime.now().minusDays(1));

				when(promotionRepository.findById(1L)).thenReturn(Optional.of(promotion1));

				var patch = new PromotionPatchDTO(
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined()
				);

				assertThrows(DomainValidationException.class,
						 () -> promotionCrudService.patch(1L, patch));
		}

		@Test
		void patchPromotion_WhenSentAsNull_SetsNull() {
				var patch = new PromotionPatchDTO(
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.of(null),
						JsonNullable.of(null)
				);

				when(promotionRepository.findById(1L)).thenReturn(Optional.of(promotion1));
				when(promotionRepository.save(any())).thenReturn(promotion1);

				PromotionView result = promotionCrudService.patch(1L, patch);

				verify(promotionRepository).save(promotion1);
				assertNull(promotion1.getWhenJson());
				assertNull(promotion1.getActionJson());
		}

		@Test
		void patchPromotion_WhenHasValue_UsesObjectMapper() {
				var whenObj = ExprFixture.alwaysTrue();
        Action actionObj = new Action.FixedOff(100, null, null);

				when(objectMapper.valueToTree(any(Expr.class))).thenReturn(null);
				when(objectMapper.valueToTree(any(Action.class))).thenReturn(null);
				when(promotionRepository.findById(1L)).thenReturn(Optional.of(promotion1));
				when(promotionRepository.save(any())).thenReturn(promotion1);

				var patch = new PromotionPatchDTO(
						JsonNullable.undefined(), 
						JsonNullable.undefined(), 
						JsonNullable.undefined(),
						JsonNullable.undefined(), 
						JsonNullable.undefined(), 
						JsonNullable.undefined(),
						JsonNullable.undefined(),
						JsonNullable.of(whenObj),
						JsonNullable.of(actionObj)
				);

				promotionCrudService.patch(1L, patch);

				verify(objectMapper).valueToTree(eq((Expr) whenObj));
				verify(objectMapper).valueToTree(eq((Action) actionObj));
		}

		@Test
		void deletePromotion_NotExists() {
				when(promotionRepository.existsById(1L)).thenReturn(false);

				ResponseStatusException ex = assertThrows(
						ResponseStatusException.class,
						() -> promotionCrudService.delete(1L)
				);

				assertEquals(404, ex.getStatusCode().value());
		}

		@Test
		void deletePromotion_ExistsButNotFoundOnFetch() {
				when(promotionRepository.existsById(1L)).thenReturn(true);
				when(promotionRepository.findById(1L)).thenReturn(Optional.empty());

				assertThrows(ResponseStatusException.class, () -> promotionCrudService.delete(1L));
		}

		@Test
		void deletePromotion_WithImage_DeletesImageToo() {
				promotion1.setUrlImage("https://x.com/image.png");

				when(promotionRepository.existsById(1L)).thenReturn(true);
				when(promotionRepository.findById(1L)).thenReturn(Optional.of(promotion1));

				promotionCrudService.delete(1L);

				verify(promotionRepository).deleteById(1L);
		}

		@Test
		void createPromotion_StartNull_EndNotNull_DoesNotThrow() {
				PromotionUpsertDTO dto = new PromotionUpsertDTO(
								"Promo X",
								1,
								true,
								CombiningMode.NORMAL,
								null,
								OffsetDateTime.now(),
								null,
								null,
								null
				);

				when(promotionRepository.save(any())).thenReturn(promotion1);
				when(objectMapper.valueToTree(any())).thenReturn(null);

				assertDoesNotThrow(() -> promotionCrudService.create(dto));
		}


		@Test
		void patchPromotion_PresentNullField_DoesNotThrow() {
				PromotionPatchDTO patch = new PromotionPatchDTO(
								JsonNullable.of(null),  // <--- ESTA rama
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

				assertDoesNotThrow(() -> promotionCrudService.patch(1L, patch));
		}
}

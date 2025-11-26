package ar.uba.fi.ingsoft1.product_example.promotion.controller;

import ar.uba.fi.ingsoft1.product_example.promotions.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.openapitools.jackson.nullable.JsonNullableModule;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.hamcrest.Matchers.containsString;
import ar.uba.fi.ingsoft1.product_example.promotions.support.CartItemViewFromCartRequestBuilder;
import ar.uba.fi.ingsoft1.product_example.fixtures.*;

import java.time.OffsetDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class PromotionRestControllerTest {

    private MockMvc mockMvc;

    @Mock
    private PromotionCrudService service;

    @InjectMocks
    private PromotionController controller;

    private ObjectMapper objectMapper;

    private PromotionView sampleView;

		@Mock
		private PromotionPricingService pricingService;

		@Mock
		private CartItemViewFromCartRequestBuilder cartRequestBuilder;

    @BeforeEach
    void setup() {
        objectMapper = new ObjectMapper();

        objectMapper.registerModule(new JsonNullableModule());

        objectMapper.registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());

        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(new MappingJackson2HttpMessageConverter(objectMapper))
                .build();

        sampleView = new PromotionView(
                1L,
                "Promo1",
                10,
                true,
                CombiningMode.NORMAL,
                OffsetDateTime.now(),
                OffsetDateTime.now().plusDays(1),
                "https://example.com/image.png",
                null,
                null
        );
    }

    @Test
    void listPromotions_ReturnsList() throws Exception {
        when(service.list(any())).thenReturn(List.of(sampleView));

        mockMvc.perform(get("/promotions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(sampleView.id()))
                .andExpect(jsonPath("$[0].name").value(sampleView.name()));
    }

    @Test
    void getPromotion_ReturnsPromotion() throws Exception {
        when(service.get(1L)).thenReturn(sampleView);

        mockMvc.perform(get("/promotions/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(sampleView.id()))
                .andExpect(jsonPath("$.name").value(sampleView.name()));
    }

    @Test
    void patchPromotion_ReturnsPatched() throws Exception {
        PromotionPatchDTO patchDto = new PromotionPatchDTO(
                null, null, null, null, null, null, null, null, null
        );

        when(service.patch(eq(1L), any())).thenReturn(sampleView);

        mockMvc.perform(patch("/promotions/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(patchDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(sampleView.id()));
    }

    @Test
    void deletePromotion_ReturnsNoContent() throws Exception {
        doNothing().when(service).delete(1L);

        mockMvc.perform(delete("/promotions/1"))
                .andExpect(status().isNoContent());
    }

		@Test
		void createPromotion_ReturnsCreated() throws Exception {
			var expr = ExprFixture.alwaysTrue();
			Action action = new Action.FixedOff(100, null, null);
				PromotionUpsertDTO createDto = new PromotionUpsertDTO(
								"PromoNew",
								15,
								true,
								CombiningMode.NORMAL,
								OffsetDateTime.now(),
								OffsetDateTime.now().plusDays(2),
								"https://example.com/new.png",
								expr,
								action
				);

				when(service.create(any())).thenReturn(sampleView);

				mockMvc.perform(post("/promotions")
												.contentType(MediaType.APPLICATION_JSON)
												.content(objectMapper.writeValueAsString(createDto)))
								.andExpect(status().isCreated())
								.andExpect(header().string("Location", org.hamcrest.Matchers.containsString("/promotions/" + sampleView.id())))
								.andExpect(jsonPath("$.id").value(sampleView.id()))
								.andExpect(jsonPath("$.name").value(sampleView.name()));
		}


		@Test
		void replacePromotion_ReturnsReplaced() throws Exception {
			var expr = ExprFixture.alwaysTrue();
			Action action = new Action.FixedOff(100, null, null);
			PromotionUpsertDTO replaceDto = new PromotionUpsertDTO(
								"PromoReplace",
								20,
								false,
								CombiningMode.NORMAL,
								OffsetDateTime.now(),
								OffsetDateTime.now().plusDays(3),
								"https://example.com/replace.png",
								expr,
								action
				);

				when(service.replace(eq(1L), any())).thenReturn(sampleView);

				mockMvc.perform(put("/promotions/1")
												.contentType(MediaType.APPLICATION_JSON)
												.content(objectMapper.writeValueAsString(replaceDto)))
								.andExpect(status().isOk())
								.andExpect(jsonPath("$.id").value(sampleView.id()))
								.andExpect(jsonPath("$.name").value(sampleView.name()));
		}

		@Test
		void priceCart_ReturnsPricingResult() throws Exception {
				// Creamos un resultado de pricing simulado
				List<PromotionPricingService.AppliedDetail> applied = List.of();
				PromotionPricingService.PricingResult result =
						new PromotionPricingService.PricingResult(1000, 200, 800, applied);

				// Creamos request con lista vacía (necesario para el constructor del record)
				CartPricingRequestDTO cartRequest = new CartPricingRequestDTO(List.of());

				when(cartRequestBuilder.fromRequest(any())).thenReturn(List.of());
				when(pricingService.applyPromotionsToItems(any())).thenReturn(result);

				mockMvc.perform(post("/promotions/price-cart")
												.contentType(MediaType.APPLICATION_JSON)
												.content(objectMapper.writeValueAsString(cartRequest)))
								.andExpect(status().isOk())
								.andExpect(jsonPath("$.subtotalCents").value(result.subtotalCents()))
								.andExpect(jsonPath("$.discountCents").value(result.discountCents()))
								.andExpect(jsonPath("$.totalCents").value(result.totalCents()))
								.andExpect(jsonPath("$.applied").isArray());
		}
}

package ar.uba.fi.ingsoft1.product_example.promotions.controller;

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
import static org.junit.jupiter.api.Assertions.assertEquals;

import ar.uba.fi.ingsoft1.product_example.promotions.support.CartItemViewFromCartRequestBuilder;
import ar.uba.fi.ingsoft1.product_example.fixtures.*;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.user.UserService;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class PromotionRestControllerTest {

    private MockMvc mockMvc;

    @InjectMocks
    private PromotionController controller;

    private ObjectMapper objectMapper;

    private PromotionView sampleView;

		@Mock
		private PromotionPricingService pricingService;

		@Mock
		private CartItemViewFromCartRequestBuilder cartRequestBuilder;

		@Mock
    private UserService userService;

		@Mock 
		private PromotionCrudService crudService;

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
        when(crudService.list(any())).thenReturn(List.of(sampleView));

        mockMvc.perform(get("/promotions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(sampleView.id()))
                .andExpect(jsonPath("$[0].name").value(sampleView.name()));
    }

    @Test
    void getPromotion_ReturnsPromotion() throws Exception {
        when(crudService.get(1L)).thenReturn(sampleView);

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

        when(crudService.patch(eq(1L), any())).thenReturn(sampleView);

        mockMvc.perform(patch("/promotions/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(patchDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(sampleView.id()));
    }

    @Test
    void deletePromotion_ReturnsNoContent() throws Exception {
        doNothing().when(crudService).delete(1L);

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

				when(crudService.create(any())).thenReturn(sampleView);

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

				when(crudService.replace(eq(1L), any())).thenReturn(sampleView);

				mockMvc.perform(put("/promotions/1")
												.contentType(MediaType.APPLICATION_JSON)
												.content(objectMapper.writeValueAsString(replaceDto)))
								.andExpect(status().isOk())
								.andExpect(jsonPath("$.id").value(sampleView.id()))
								.andExpect(jsonPath("$.name").value(sampleView.name()));
		}

		@Test
		void priceCart_ReturnsPricingResult() throws Exception {
				List<PromotionPricingService.AppliedDetail> applied = List.of();
				PromotionPricingService.PricingResult result =
						new PromotionPricingService.PricingResult(1000, 200, 800, applied);

				CartPricingRequestDTO cartRequest = new CartPricingRequestDTO(null, List.of());

				when(cartRequestBuilder.fromRequest(any())).thenReturn(List.of());
				when(pricingService.applyPromotionsToItems(any(), any())).thenReturn(result);

				mockMvc.perform(post("/promotions/price-cart")
												.contentType(MediaType.APPLICATION_JSON)
												.content(objectMapper.writeValueAsString(cartRequest)))
								.andExpect(status().isOk())
								.andExpect(jsonPath("$.subtotalCents").value(result.subtotalCents()))
								.andExpect(jsonPath("$.discountCents").value(result.discountCents()))
								.andExpect(jsonPath("$.totalCents").value(result.totalCents()))
								.andExpect(jsonPath("$.applied").isArray());
		}

		@Test
		void priceCart_customerIdNull_returnsEmptySegments() throws Exception {
				CartPricingRequestDTO cartRequest = new CartPricingRequestDTO(null, List.of());
				PromotionPricingService.PricingResult result =
								new PromotionPricingService.PricingResult(1000, 200, 800, List.of());

				when(cartRequestBuilder.fromRequest(any())).thenReturn(List.of());
				when(pricingService.applyPromotionsToItems(any(), eq(Set.of()))).thenReturn(result);

				mockMvc.perform(post("/promotions/price-cart")
												.contentType(MediaType.APPLICATION_JSON)
												.content(objectMapper.writeValueAsString(cartRequest)))
								.andExpect(status().isOk())
								.andExpect(jsonPath("$.subtotalCents").value(result.subtotalCents()))
								.andExpect(jsonPath("$.discountCents").value(result.discountCents()))
								.andExpect(jsonPath("$.totalCents").value(result.totalCents()));
		}

		@Test
		void priceCart_customerIdWithFiubaEmail_returnsFIUBASegment() throws Exception {
				User user = new User();
				user.setEmail("student@fi.uba.ar");
				when(userService.findById(1L)).thenReturn(Optional.of(user));

				CartPricingRequestDTO cartRequest = new CartPricingRequestDTO(1L, List.of());
				PromotionPricingService.PricingResult result =
								new PromotionPricingService.PricingResult(1000, 200, 800, List.of());

				when(cartRequestBuilder.fromRequest(any())).thenReturn(List.of());
				when(pricingService.applyPromotionsToItems(any(), eq(Set.of("FIUBA")))).thenReturn(result);

				mockMvc.perform(post("/promotions/price-cart")
												.contentType(MediaType.APPLICATION_JSON)
												.content(objectMapper.writeValueAsString(cartRequest)))
								.andExpect(status().isOk())
								.andExpect(jsonPath("$.subtotalCents").value(result.subtotalCents()))
								.andExpect(jsonPath("$.discountCents").value(result.discountCents()))
								.andExpect(jsonPath("$.totalCents").value(result.totalCents()));
		}

		@Test
		void priceCart_customerIdWithOtherEmail_returnsEmptySegments() throws Exception {
				User user = new User();
				user.setEmail("user@gmail.com");
				when(userService.findById(2L)).thenReturn(Optional.of(user));

				CartPricingRequestDTO cartRequest = new CartPricingRequestDTO(2L, List.of());
				PromotionPricingService.PricingResult result =
								new PromotionPricingService.PricingResult(1000, 200, 800, List.of());

				when(cartRequestBuilder.fromRequest(any())).thenReturn(List.of());
				when(pricingService.applyPromotionsToItems(any(), eq(Set.of()))).thenReturn(result);

				mockMvc.perform(post("/promotions/price-cart")
												.contentType(MediaType.APPLICATION_JSON)
												.content(objectMapper.writeValueAsString(cartRequest)))
								.andExpect(status().isOk())
								.andExpect(jsonPath("$.subtotalCents").value(result.subtotalCents()))
								.andExpect(jsonPath("$.discountCents").value(result.discountCents()))
								.andExpect(jsonPath("$.totalCents").value(result.totalCents()));
		}

		@Test
		void priceCart_customerIdNonExisting_returnsEmptySegments() throws Exception {
				when(userService.findById(999L)).thenReturn(Optional.empty());

				CartPricingRequestDTO cartRequest = new CartPricingRequestDTO(999L, List.of());
				PromotionPricingService.PricingResult result =
								new PromotionPricingService.PricingResult(1000, 200, 800, List.of());

				when(cartRequestBuilder.fromRequest(any())).thenReturn(List.of());
				when(pricingService.applyPromotionsToItems(any(), eq(Set.of()))).thenReturn(result);

				mockMvc.perform(post("/promotions/price-cart")
												.contentType(MediaType.APPLICATION_JSON)
												.content(objectMapper.writeValueAsString(cartRequest)))
								.andExpect(status().isOk())
								.andExpect(jsonPath("$.subtotalCents").value(result.subtotalCents()))
								.andExpect(jsonPath("$.discountCents").value(result.discountCents()))
								.andExpect(jsonPath("$.totalCents").value(result.totalCents()));
		}
}

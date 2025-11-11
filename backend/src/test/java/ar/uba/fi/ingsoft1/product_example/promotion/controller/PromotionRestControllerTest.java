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
}

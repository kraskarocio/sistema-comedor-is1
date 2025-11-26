package ar.uba.fi.ingsoft1.product_example.promotions.support;

import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
import ar.uba.fi.ingsoft1.product_example.promotions.support.CartItemViewFromDtoBuilder;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.fixtures.OrderItemFixture;
import ar.uba.fi.ingsoft1.product_example.fixtures.OrderItemResponseFixture;
import ar.uba.fi.ingsoft1.product_example.fixtures.OrderResponseDTOFixture;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderItemResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderResponseDTO;
import ar.uba.fi.ingsoft1.product_example.orders.state.OrderStatus;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView.ItemType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.mockito.junit.jupiter.MockitoExtension;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CartItemViewFromDtoBuilderTest {

		@Mock
    ProductRepository productRepository;

    @Mock
    ComboRepository comboRepository;

    CartItemViewFromDtoBuilder builder;

    @BeforeEach
    void setup() {
        builder = new CartItemViewFromDtoBuilder(productRepository, comboRepository);
    }

    @Test
    void safeUpper_null_returnsEmptyString() throws Exception {
        var m = CartItemViewFromDtoBuilder.class.getDeclaredMethod("safeUpper", String.class);
        m.setAccessible(true);
        String result = (String) m.invoke(null, (String) null);
        assertEquals("", result);
    }

    @Test
    void safeUpper_value_returnsUppercase() throws Exception {
        var m = CartItemViewFromDtoBuilder.class.getDeclaredMethod("safeUpper", String.class);
        m.setAccessible(true);
        String result = (String) m.invoke(null, "combo");
        assertEquals("COMBO", result);
    }

		@Test
		void toCentsFromUnits_null_returnsZero() throws Exception {
				var m = CartItemViewFromDtoBuilder.class.getDeclaredMethod("toCentsFromUnits", Number.class);
				m.setAccessible(true);
				assertEquals(0, m.invoke(null, (Number) null));
		}

		@Test
		void toCentsFromUnits_negative_returnsZero() throws Exception {
				var m = CartItemViewFromDtoBuilder.class.getDeclaredMethod("toCentsFromUnits", Number.class);
				m.setAccessible(true);
				assertEquals(0, m.invoke(null, -10));
		}

		@Test
		void toCentsFromUnits_large_clampedToMaxInt() throws Exception {
				var m = CartItemViewFromDtoBuilder.class.getDeclaredMethod("toCentsFromUnits", Number.class);
				m.setAccessible(true);
				assertEquals(Integer.MAX_VALUE, m.invoke(null, (double) Integer.MAX_VALUE + 100000));
		}

		@Test
		void toCentsFromUnits_normalRounded() throws Exception {
				var m = CartItemViewFromDtoBuilder.class.getDeclaredMethod("toCentsFromUnits", Number.class);
				m.setAccessible(true);
				assertEquals(12340, m.invoke(null, 123.4));
				assertEquals(12360, m.invoke(null, 123.6));
		}

    @Test
    void fromDto_null_throws() {
        assertThrows(NullPointerException.class, () -> builder.fromDto(null));
    }

    @Test
    void fromDto_emptyItems_returnsEmptyList() {
        var dto = OrderResponseDTOFixture.validOrderResponseDTO(List.of());
        var res = builder.fromDto(dto);
        assertTrue(res.isEmpty());
    }

    @Test
    void fromDto_quantityZero_skipped() {
        var item = OrderItemResponseFixture.productItem(1L, 1L, 0.0, "x");
        var dto = OrderResponseDTOFixture.validOrderResponseDTO(List.of(item));
        var res = builder.fromDto(dto);
        assertTrue(res.isEmpty());
    }

    @Test
    void fromDto_referenceIdNull_throws() {
        var item = OrderItemResponseFixture.productItem(1L, null, 2.0, "x");
        var dto = OrderResponseDTOFixture.validOrderResponseDTO(List.of(item));

        assertThrows(NullPointerException.class, () -> builder.fromDto(dto));
    }

    @Test
    void fromDto_unknownType_throws() {
        var item = OrderItemResponseFixture.invalidType(1L, 1L, 2.0, "zzzz");
        var dto = OrderResponseDTOFixture.validOrderResponseDTO(List.of(item));

        assertThrows(IllegalArgumentException.class, () -> builder.fromDto(dto));
    }

    @Test
    void fromDto_product_ok() {
        var cat = new Category();
        cat.setId(10L);

        Product p = mock(Product.class);
        when(p.getId()).thenReturn(1L);
        lenient().when(p.getName()).thenReturn("P1");
        when(p.getPrice()).thenReturn(150.0);
        when(p.getCategories()).thenReturn(Set.of(cat));

        when(productRepository.findById(1L)).thenReturn(Optional.of(p));

        var item = OrderItemResponseFixture.productItem(1L, 1L, 2.0, "x");
        var dto = OrderResponseDTOFixture.validOrderResponseDTO(List.of(item));

        var out = builder.fromDto(dto);

        assertEquals(1, out.size());
        CartItemView cv = out.get(0);

        assertEquals(1L, cv.referenceId());
        assertEquals("x", cv.name());
        assertEquals(ItemType.PRODUCT, cv.type());
        assertEquals(2.0, cv.quantity());
        assertEquals(15000, cv.unitPriceCents());
        assertEquals(Set.of(10L), cv.categoryIds());
    }

    @Test
    void fromDto_product_missing_throws() {
        when(productRepository.findById(1L)).thenReturn(Optional.empty());

        var item = OrderItemResponseFixture.productItem(1L, 1L, 2.0, null);
        var dto = OrderResponseDTOFixture.validOrderResponseDTO(List.of(item));

        assertThrows(IllegalArgumentException.class, () -> builder.fromDto(dto));
    }

    @Test
    void fromDto_combo_ok() {
        var cat = new Category();
        cat.setId(20L);

        Combo c = mock(Combo.class);
        when(c.getId()).thenReturn(5L);
        when(c.getName()).thenReturn("C1");
        when(c.getPrice()).thenReturn(300.0);
        when(c.getCategories()).thenReturn(Set.of(cat));

        when(comboRepository.findById(5L)).thenReturn(Optional.of(c));

        var item = OrderItemResponseFixture.comboItem(5L, 5L, 1.0, null);
				var dto = OrderResponseDTOFixture.validOrderResponseDTO(List.of(item));

        var out = builder.fromDto(dto);

        assertEquals(1, out.size());
        CartItemView cv = out.get(0);

        assertEquals(5L, cv.referenceId());
        assertEquals("C1", cv.name());
        assertEquals(ItemType.COMBO, cv.type());
        assertEquals(1.0, cv.quantity());
        assertEquals(30000, cv.unitPriceCents());
        assertEquals(Set.of(20L), cv.categoryIds());
    }

    @Test
    void fromDto_combo_missing_throws() {
        when(comboRepository.findById(5L)).thenReturn(Optional.empty());

        var item = OrderItemResponseFixture.comboItem(5L, 5L, 1.0, null);
				var dto = OrderResponseDTOFixture.validOrderResponseDTO(List.of(item));

        assertThrows(IllegalArgumentException.class, () -> builder.fromDto(dto));
    }
}

package ar.uba.fi.ingsoft1.product_example.promotions.support;

import ar.uba.fi.ingsoft1.product_example.category.domain.Category;
import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import ar.uba.fi.ingsoft1.product_example.combos.ComboRepository;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.products.ProductRepository;
import ar.uba.fi.ingsoft1.product_example.promotions.CartPricingItemDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.CartPricingRequestDTO;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CartItemView.ItemType;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.*;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CartItemViewFromCartRequestBuilderTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ComboRepository comboRepository;

    private CartItemViewFromCartRequestBuilder builder;

    @BeforeEach
    void setup() {
        MockitoAnnotations.openMocks(this);
        builder = new CartItemViewFromCartRequestBuilder(productRepository, comboRepository);
    }

    @Test
    void fromRequest_nullDto_throws() {
        assertThrows(NullPointerException.class,
                () -> builder.fromRequest(null));
    }

    @Test
    void fromRequest_emptyItems_returnsEmptyList() {
        var dto = new CartPricingRequestDTO(null, List.of());
        var result = builder.fromRequest(dto);
        assertTrue(result.isEmpty());
    }

    @Test
    void fromRequest_itemsContainsNull_ignoresNulls() {
				var dto = new CartPricingRequestDTO(null, Arrays.asList(
								null,
								new CartPricingItemDTO(1L, ItemType.PRODUCT, 1)
				));

        var p = mockProduct(1L, "Prod1", 10.0, Set.of());
        when(productRepository.findById(1L)).thenReturn(Optional.of(p));

        var list = builder.fromRequest(dto);
        assertEquals(1, list.size());
    }

    @Test
    void fromRequest_quantityZeroOrNegative_ignored() {
        var dto = new CartPricingRequestDTO(null, List.of(
                new CartPricingItemDTO(1L, ItemType.PRODUCT, 0),
                new CartPricingItemDTO(2L, ItemType.PRODUCT, -5)
        ));
        var result = builder.fromRequest(dto);
        assertTrue(result.isEmpty());
    }

    // ---- PRODUCT ----

    @Test
    void fromRequest_productFound_buildsItem() {
        var dto = new CartPricingRequestDTO(null, List.of(
                new CartPricingItemDTO(10L, ItemType.PRODUCT, 2)
        ));

        var p = mockProduct(10L, "Café", 15.80, Set.of(
                category(101L), category(102L)));

        when(productRepository.findById(10L)).thenReturn(Optional.of(p));

        var out = builder.fromRequest(dto);
        assertEquals(1, out.size());

        var v = out.get(0);
        assertEquals(10L, v.referenceId());
        assertEquals("Café", v.name());
        assertEquals(ItemType.PRODUCT, v.type());
        assertEquals(2, v.quantity());
        assertEquals(1580, v.unitPriceCents());
        assertEquals(Set.of(101L, 102L), v.categoryIds());
    }

    @Test
    void fromRequest_productNotFound_throws() {
        var dto = new CartPricingRequestDTO(null, List.of(
                new CartPricingItemDTO(99L, ItemType.PRODUCT, 1)
        ));
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
                () -> builder.fromRequest(dto));
    }

    // ---- COMBO ----

    @Test
    void fromRequest_comboFound_buildsItem() {
        var dto = new CartPricingRequestDTO(null, List.of(
                new CartPricingItemDTO(5L, ItemType.COMBO, 1.5)
        ));

        var combo = mockCombo(5L, "Combo1", 20.0, Set.of(category(200L)));
        when(comboRepository.findById(5L)).thenReturn(Optional.of(combo));

        var out = builder.fromRequest(dto);
        assertEquals(1, out.size());

        var v = out.get(0);
        assertEquals(5L, v.referenceId());
        assertEquals("Combo1", v.name());
        assertEquals(ItemType.COMBO, v.type());
        assertEquals(1.5, v.quantity());
        assertEquals(2000, v.unitPriceCents());
        assertEquals(Set.of(200L), v.categoryIds());
    }

    @Test
    void fromRequest_comboNotFound_throws() {
        var dto = new CartPricingRequestDTO(null, List.of(
                new CartPricingItemDTO(123L, ItemType.COMBO, 1)
        ));

        when(comboRepository.findById(123L)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
                () -> builder.fromRequest(dto));
    }

    // ---- TYPE INVALID ----

    @Test
    void fromRequest_unknownType_throws() {
        var dto = new CartPricingRequestDTO(null, List.of(
                new CartPricingItemDTO(1L, null, 1)
        ));
        assertThrows(NullPointerException.class,
                () -> builder.fromRequest(dto));
    }

    // ---- toCentsFromUnits ----

    @Test
    void toCentsFromUnits_null_returnsZero() {
        assertEquals(0, invokeToCents(null));
    }

    @Test
    void toCentsFromUnits_negative_returnsZero() {
        assertEquals(0, invokeToCents(-5));
    }

    @Test
    void toCentsFromUnits_normal() {
        assertEquals(1234, invokeToCents(12.34));
    }

    @Test
    void toCentsFromUnits_tooLarge_capsToMaxInt() {
        assertEquals(Integer.MAX_VALUE, invokeToCents(50_000_000_000d));
    }

    // ---- helpers ----

    private int invokeToCents(Number n) {
        try {
            var m = CartItemViewFromCartRequestBuilder.class
                    .getDeclaredMethod("toCentsFromUnits", Number.class);
            m.setAccessible(true);
            return (int) m.invoke(null, n);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    private Product mockProduct(Long id, String name, double price, Set<Category> cats) {
        Product p = mock(Product.class);
        when(p.getId()).thenReturn(id);
        when(p.getName()).thenReturn(name);
        when(p.getPrice()).thenReturn(price);
        when(p.getCategories()).thenReturn(cats);
        return p;
    }

    private Combo mockCombo(Long id, String name, double price, Set<Category> cats) {
        Combo c = mock(Combo.class);
        when(c.getId()).thenReturn(id);
        when(c.getName()).thenReturn(name);
        when(c.getPrice()).thenReturn(price);
        when(c.getCategories()).thenReturn(cats);
        return c;
    }

    private Category category(Long id) {
        Category c = mock(Category.class);
        when(c.getId()).thenReturn(id);
        return c;
    }
}

package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.promotions.*;
import com.fasterxml.jackson.databind.node.JsonNodeFactory;
import com.fasterxml.jackson.databind.node.ObjectNode;

import static org.mockito.Mockito.*;

public class PromotionFixture {

    public static Promotion promotion(
            Long id,
            String name,
            CombiningMode mode
    ) {
        Promotion p = mock(Promotion.class);

        lenient().when(p.getId()).thenReturn(id);
        lenient().when(p.getName()).thenReturn(name);
        lenient().when(p.getCombiningMode()).thenReturn(mode);

        ObjectNode when = JsonNodeFactory.instance.objectNode().put("id", id);
        ObjectNode action = JsonNodeFactory.instance.objectNode().put("id", id);

        lenient().when(p.getWhenJson()).thenReturn(when);
        lenient().when(p.getActionJson()).thenReturn(action);

        return p;
    }
}

package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.promotions.Action;
import ar.uba.fi.ingsoft1.product_example.promotions.Expr;
import ar.uba.fi.ingsoft1.product_example.promotions.Promotion;
import com.fasterxml.jackson.databind.ObjectMapper;

import static org.mockito.Mockito.*;

public class JsonMappingFixture {

    public static void stubJson(ObjectMapper mapper, Promotion p, Expr e, Action a) throws Exception {
        when(mapper.treeToValue(p.getWhenJson(), Expr.class)).thenReturn(e);
        lenient().when(mapper.treeToValue(p.getActionJson(), Action.class)).thenReturn(a);
    }
}

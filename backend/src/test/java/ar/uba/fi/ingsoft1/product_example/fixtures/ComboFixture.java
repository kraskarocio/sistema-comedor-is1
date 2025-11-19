package ar.uba.fi.ingsoft1.product_example.fixtures;

import ar.uba.fi.ingsoft1.product_example.combos.domain.Combo;
import java.lang.reflect.Field;

public class ComboFixture {

    public static Combo comboEntity(Long id, String name) {
        Combo c = new Combo(name, "Smth", "example.com", 150.0);

        try {
            Field idField = Combo.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(c, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }

        return c;
    }
}

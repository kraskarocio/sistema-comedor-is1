package ar.uba.fi.ingsoft1.product_example.promotions;

import java.util.Collections;
import java.util.List;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "op")
@JsonSubTypes({
        @JsonSubTypes.Type(value = Expr.And.class, name = "and"),
        @JsonSubTypes.Type(value = Expr.Or.class, name = "or"),
        @JsonSubTypes.Type(value = Expr.Not.class, name = "not"),
        @JsonSubTypes.Type(value = Expr.Ge.class, name = "ge"),
        @JsonSubTypes.Type(value = Expr.Contains.class, name = "contains"),
        @JsonSubTypes.Type(value = Expr.SegmentIn.class, name = "segmentIn"),
        @JsonSubTypes.Type(value = Expr.DateBetween.class, name = "dateBetween"),
})
public sealed interface Expr
        permits Expr.And, Expr.Or, Expr.Not, Expr.Ge, Expr.Contains, Expr.SegmentIn, Expr.DateBetween {

    boolean eval(PromoContext ctx);

    // Boolean combinators (nested records are implicitly public static)
    record And(List<Expr> args) implements Expr {
        public boolean eval(PromoContext c) {
            return args != null && args.stream().allMatch(e -> e.eval(c));
        }
    }

    record Or(List<Expr> args) implements Expr {
        public boolean eval(PromoContext c) {
            return args != null && args.stream().anyMatch(e -> e.eval(c));
        }
    }

    record Not(Expr arg) implements Expr {
        public boolean eval(PromoContext c) {
            return arg != null && !arg.eval(c);
        }
    }

    // Leaf predicates
    record Ge(String path, double value) implements Expr {
        public boolean eval(PromoContext c) {
            return c.num(path) >= value;
        }
    }

    record Contains(String path, String value) implements Expr {
        public boolean eval(PromoContext c) {
            return c.strings(path).contains(value);
        }
    }

    record SegmentIn(Set<String> segments) implements Expr {
        public boolean eval(PromoContext c) {
            return !Collections.disjoint(segments, c.getCustomerSegments());
        }
    }

    record DateBetween(String startIso, String endIso) implements Expr {
        public boolean eval(PromoContext c) {
            var t = c.getNow().toInstant();
            var a = java.time.Instant.parse(startIso + "T00:00:00Z");
            var b = java.time.Instant.parse(endIso + "T23:59:59Z");
            return !t.isBefore(a) && !t.isAfter(b);
        }
    }
}

import { useEffect, useState } from "react";

import type { Product } from "../../models/Product";
import { AddToCartButton } from "../AddToCartButton/AddToCartButton";
import { CategoryBadge } from "../CategoryBadge/CategoryBadge";
import { QuantityStepper } from "../QuantityStepper/QuantityStepper";
import { UnavailableBadge } from "../UnavailableBadge/UnavailableBadge";
import styles from "./ProductCard.module.css";

type Props = {
  product: Product;
  onClick?: (id: number) => void;
  // TODO: Wire this up!
  onAddToCart?: (id: number, qty: number) => void; // ready for future wiring
  onQuantityChange?: (id: number, qty: number) => void;
};

function spicyIcon(level = 0) {
  return "🌶".repeat(level);
}

const isOutOfStock = (p: Pick<Product, "stock">) => (p.stock ?? 0) <= 0;

export function ProductCard({ product, onClick, onAddToCart, onQuantityChange }: Props) {
  const [showQty, setShowQty] = useState(false);
  const [qty, setQty] = useState(1); // always >= 1

  const handleAdd = () => {
    if (!showQty) setShowQty(true);
    onAddToCart?.(product.id, qty); // ready for future wiring
  };

  const handleQty = (next: number) => {
    setQty(next);
    onQuantityChange?.(product.id, next);

    if (next === 0) {
      // hide the stepper and reset the "ready" value back to 1
      setShowQty(false);
      setQty(1);
      // this onQuantityChange(0) already signaled that the product should be removed from the cart.
    }
  };

  // Used to renderize a "Currently Unavailable" badge
  const out = isOutOfStock(product);

  // If product stocks changes, adjust quantity selected to new available stock
  useEffect(() => {
    if (typeof product.stock === "number") {
      setQty((q) => Math.min(q, Math.max(0, product.stock)));
    }
  }, [product.stock]);

  return (
    <article
      className={`${styles.card} ${out ? styles.out : ""}`}
      role="button"
      tabIndex={0}
      onClick={() => onClick?.(product.id)}
      onKeyDown={(e) => e.key === "Enter" && onClick?.(product.id)}
      aria-disabled={out || undefined}
    >
      <div className={styles.imageWrap}>
        <img src={product.imageUrl} alt={product.name} />

        {/* actions: top-left */}
        <div className={styles.actions}>
          {out ? (
            <UnavailableBadge />
          ) : !showQty ? (
            <AddToCartButton label={`Add ${product.name} to cart`} size={40} onClick={handleAdd} />
          ) : (
            <QuantityStepper value={qty} onChange={handleQty} min={0} max={product.stock} size={32} />
          )}
        </div>

        {/* badges: top-right */}
        <div className={styles.badges}>
          <CategoryBadge category={product.category} />
          {product.diets?.includes("vegan") && <span className={styles.tag}>Vegan</span>}
          {product.diets?.includes("vegetarian") && <span className={styles.tag}>Veggie</span>}
          {product.diets?.includes("gluten-free") && <span className={styles.tag}>GF</span>}
        </div>
      </div>

      <div className={styles.body}>
        <p className={styles.productDesc}>{product.description ?? "—"}</p>
        <div className={styles.row}>
          <p className={styles.price}>
            {new Intl.NumberFormat(undefined, { style: "currency", currency: "ARS" }).format(product.price)}
          </p>
          <h3 className={styles.title}>{product.name}</h3>
          {!!product.spicyLevel && (
            <span className={styles.spicy} aria-label={`Spicy level ${product.spicyLevel}`}>
              {spicyIcon(product.spicyLevel)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

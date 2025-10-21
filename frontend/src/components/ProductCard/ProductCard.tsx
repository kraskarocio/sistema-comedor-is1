import { useEffect, useState } from 'react';

import type { Product } from '../../models/Product';
import { AddToCartButton } from '../AddToCartButton/AddToCartButton';
import { QuantityStepper } from '../QuantityStepper/QuantityStepper';
import { UnavailableBadge } from '../UnavailableBadge/UnavailableBadge';
import styles from './ProductCard.module.css';

type Props = {
  product: Product;
  onClick?: (id: number) => void;
  onAddToCart?: (id: number, qty: number) => void;
  onQuantityChange?: (id: number, qty: number) => void;
};

const isOutOfStock = (p: Pick<Product, 'stock'>) => (p.stock ?? 0) <= 0;

export function ProductCard({ product, onClick, onAddToCart, onQuantityChange }: Props) {
  const [showQty, setShowQty] = useState(false);
  const [qty, setQty] = useState(1); // always >= 1

  const handleAdd = () => {
    if (!showQty) setShowQty(true);
    onAddToCart?.(product.id, qty);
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
    if (typeof product.stock === 'number') {
      setQty((q) => Math.min(q, Math.max(0, product.stock)));
    }
  }, [product.stock]);

  return (
    <article
      className={`${styles.card} ${out ? styles.out : ''}`}
      role="button"
      tabIndex={0}
      onClick={() => onClick?.(product.id)}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.(product.id)}
      aria-disabled={out || undefined}
    >
      <div className={styles.imageWrap}>
        <img src={product.imageUrl} alt={product.name} />

        <div className={styles.actions}>
          {out ? (
            <UnavailableBadge />
          ) : !showQty ? (
            <AddToCartButton label={`Add ${product.name} to cart`} size={40} onClick={handleAdd} />
          ) : (
            <QuantityStepper value={qty} onChange={handleQty} min={0} max={product.stock} size={32} />
          )}
        </div>
      </div>

      <div className={styles.body}>
        <p className={styles.productDesc}>{product.description ?? '—'}</p>
        <div className={styles.row}>
          <p className={styles.price}>
            {new Intl.NumberFormat(undefined, { style: 'currency', currency: 'ARS' }).format(product.price)}
          </p>
          <h3 className={styles.title}>{product.name}</h3>
        </div>
      </div>
    </article>
  );
}

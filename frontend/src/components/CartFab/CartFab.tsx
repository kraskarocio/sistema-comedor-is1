import { ShoppingCart } from "lucide-react";
import React from "react";

import styles from "./CartFab.module.css";

type Props = {
  count?: number; //(items in cart)
  onClick?: () => void; // TODO: wire up later
};

export function CartFab({ count = 0, onClick }: Props) {
  return (
    <button
      type="button"
      className={styles.fab}
      aria-label={count > 0 ? `Open cart, ${count} items` : "Open cart"}
      onClick={onClick}
    >
      <ShoppingCart size={22} aria-hidden="true" />
      {count > 0 && (
        <span className={styles.badge} aria-hidden="true">
          {count}
        </span>
      )}
    </button>
  );
}

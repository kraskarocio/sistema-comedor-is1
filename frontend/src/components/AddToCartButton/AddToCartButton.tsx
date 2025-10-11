import { Plus } from "lucide-react";
import React from "react";

import styles from "./AddToCartButton.module.css";

type Props = {
  /** Accessible label, e.g. "Add Margherita to cart" */
  label?: string;
  /** Size in px or CSS length (default 40) */
  size?: number | string;
  /** Click handler (bubbles are stopped by default) */
  onClick?: () => void;
  /** Extra classes to override theme */
  className?: string;
  /** Stop event propagation (useful inside clickable cards) */
  stopPropagation?: boolean;
};

export function AddToCartButton({
  label = "Add to cart",
  size = 40,
  onClick,
  className,
  stopPropagation = true,
}: Props) {
  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    if (stopPropagation) e.stopPropagation();
    onClick?.();
  };

  const styleVar: React.CSSProperties = {
    // provide CSS var for the module styles
    ["--size" as any]: typeof size === "number" ? `${size}px` : size,
  };

  return (
    <button
      type="button"
      className={`${styles.addBtn} ${className ?? ""}`}
      aria-label={label}
      onClick={handleClick}
      style={styleVar}
    >
      <Plus size={18} aria-hidden="true" />
    </button>
  );
}

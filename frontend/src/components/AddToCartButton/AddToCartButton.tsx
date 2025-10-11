import { Plus } from "lucide-react";
import React from "react";

import styles from "./AddToCartButton.module.css";
import { ATCB_DEFAULTS } from "./constants";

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
  label = ATCB_DEFAULTS.label,
  size = ATCB_DEFAULTS.size,
  onClick,
  className,
  stopPropagation = ATCB_DEFAULTS.stopPropagation,
}: Props) {
  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    if (stopPropagation) e.stopPropagation();
    onClick?.();
  };

  // Type-safe CSS custom property
  const styleVar: React.CSSProperties & { "--size"?: string } = {
    "--size": typeof size === "number" ? `${size}px` : size,
  };

  return (
    <button
      type="button"
      className={`${styles.addBtn} ${className ?? ""}`}
      aria-label={label}
      onClick={handleClick}
      style={styleVar}
    >
      <Plus size={ATCB_DEFAULTS.iconSize} aria-hidden="true" />
    </button>
  );
}

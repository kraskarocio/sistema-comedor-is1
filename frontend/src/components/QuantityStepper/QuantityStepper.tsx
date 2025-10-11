import { Minus, Plus } from "lucide-react";
import React from "react";

import styles from "./QuantityStepper.module.css";

type Props = {
  value: number; // current quantity (>= min)
  onChange: (next: number) => void;
  min?: number; // default 1; we'll pass 0 from the card
  size?: number; // default 32
  stopPropagation?: boolean; // default true
  className?: string;
};

export function QuantityStepper({ value, onChange, min = 1, size = 32, stopPropagation = true, className }: Props) {
  const clamp = (n: number) => Math.max(min, Math.floor(n));

  const handleDec: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    if (stopPropagation) e.stopPropagation();
    onChange(clamp(value - 1));
  };

  const handleInc: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    if (stopPropagation) e.stopPropagation();
    onChange(clamp(value + 1));
  };

  const styleVar: React.CSSProperties = {
    ["--qs-size" as any]: `${size}px`,
  };

  const atMin = value <= min;

  return (
    <div className={`${styles.stepper} ${className ?? ""}`} style={styleVar} aria-label="Quantity selector">
      <button
        type="button"
        className={styles.btn}
        onClick={handleDec}
        aria-label="Decrease"
        disabled={atMin}
        aria-disabled={atMin}
      >
        <Minus size={16} aria-hidden="true" />
      </button>

      <output className={styles.value} aria-live="polite" aria-atomic="true">
        {value}
      </output>

      <button type="button" className={styles.btn} onClick={handleInc} aria-label="Increase">
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

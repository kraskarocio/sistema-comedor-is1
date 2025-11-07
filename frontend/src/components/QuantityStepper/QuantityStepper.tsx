import { Minus, Plus } from 'lucide-react';
import React from 'react';

import styles from './QuantityStepper.module.css';
import { QS_DEFAULTS } from './constants';

type Props = {
  value: number; // current quantity (>= min)
  onChange: (next: number) => void;
  min?: number; // default 1; you can pass 0 from the card
  max?: number; // cap at available stock (optional)
  size?: number; // default 32px
  stopPropagation?: boolean; // default true
  className?: string;
};

export function QuantityStepper({
  value,
  onChange,
  min = QS_DEFAULTS.min,
  max = QS_DEFAULTS.max,
  size = QS_DEFAULTS.size,
  stopPropagation = QS_DEFAULTS.stopPropagation,
  className,
}: Props) {
  const clamp = (n: number) => {
    const floored = Math.floor(n);
    const lower = Math.max(min, floored);
    return typeof max === 'number' ? Math.min(max, lower) : lower;
  };

  const handleDec: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    if (stopPropagation) e.stopPropagation();
    onChange(clamp(value - 1));
  };

  const handleInc: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    if (stopPropagation) e.stopPropagation();
    onChange(clamp(value + 1));
  };

  // Keyboard accessibility (optional but nice)
  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (stopPropagation) e.stopPropagation();
    if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') onChange(clamp(value - 1));
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') onChange(clamp(value + 1));
    if (e.key === 'Home') onChange(clamp(min));
    if (e.key === 'End' && typeof max === 'number') onChange(clamp(max));
  };

  const styleVar: React.CSSProperties & { '--qs-size'?: string } = {
    '--qs-size': `${size}px`,
  };

  const atMin = value <= min;
  const atMax = typeof max === 'number' ? value >= max : false;

  return (
    <div
      className={`${styles.stepper} ${className ?? ''}`}
      style={styleVar}
      role="spinbutton"
      aria-label="Quantity selector"
      aria-valuemin={min}
      aria-valuemax={typeof max === 'number' ? max : undefined}
      aria-valuenow={value}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        className={styles.btn}
        onClick={handleDec}
        aria-label="Decrease"
        disabled={atMin}
        aria-disabled={atMin}
      >
        <Minus size={QS_DEFAULTS.iconSize} aria-hidden="true" />
      </button>

      <output className={styles.value} aria-live="polite" aria-atomic="true">
        {value}
      </output>

      <button
        type="button"
        className={styles.btn}
        onClick={handleInc}
        aria-label="Increase"
        disabled={atMax}
        aria-disabled={atMax}
      >
        <Plus size={QS_DEFAULTS.iconSize} aria-hidden="true" />
      </button>
    </div>
  );
}

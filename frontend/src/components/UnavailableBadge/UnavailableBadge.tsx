import React from "react";

import styles from "./UnavailableBadge.module.css";

type Props = {
  label?: string;
  className?: string;
  ariaLive?: "polite" | "assertive" | "off";
};

export function UnavailableBadge({ label = "Currently unavailable", className, ariaLive = "polite" }: Props) {
  const cls = className ? `${styles.unavailableBadge} ${className}` : styles.unavailableBadge;
  return (
    <span className={cls} role="status" aria-live={ariaLive} aria-label={label}>
      {label}
    </span>
  );
}

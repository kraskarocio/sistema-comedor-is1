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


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


import { ShoppingCart } from "lucide-react";
import React from "react";

import styles from "./CartFab.module.css";
type Props = {
  count?: number; //(items in cart)
  onClick?: () => void; // TODO: wire up later
};

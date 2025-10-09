import React from "react";
import type { Product } from "../../models/Product";
import styles from "./ProductCard.module.css";

type Props = {
    product: Product;
    onClick?: (id: number) => void;
};

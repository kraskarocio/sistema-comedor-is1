import { useQuery } from "@tanstack/react-query";
import React from "react";

import type { ProductFilters } from "../../models/Product";
import { listProducts } from "../../services/ProductServices";
import ProductCard from "../ProductCard/ProductCard";
import styles from "./ProductList.module.css";

type Props = {
  filters: ProductFilters;
  onOpenDetail?: (id: number) => void;
};


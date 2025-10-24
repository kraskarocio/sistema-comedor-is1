import { IngredientAdd } from "./Ingredients";

export interface ProductIngredient {
  id: number;
  name: string;
  quantity: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  urlImage?: string;
  ingredients: ProductIngredient[];
  maxStockPossible: number;
}

export interface ProductAdmin {
  id: number;
  name: string;
  description: string;
  urlImage?: string;
  price: number;
  ingredients: IngredientAdd[];
  maxStockPossible: number;
}

export type ProductFilters = {
  q?: string;          // filtrar por keyboard
  page?: number;
  pageSize?: number;
  sort?: "name" | "-name" | "price" | "-price";
  onPageChange?: (nextPage: number) => void; // UI callback
};

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

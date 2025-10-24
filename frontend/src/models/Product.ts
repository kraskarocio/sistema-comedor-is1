import { IngredientAdd } from "./Ingredients";

export interface ProductIngredient {
  ingredientId: number;
  ingredientName: string;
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

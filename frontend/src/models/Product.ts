import { IngredientAdd } from './Ingredients';

export interface Product {
  id: number;
  name: string;
  category?: string;
  price: number;
  description: string;
  stock: number;
  imageUrl?: string;
  createdAt?: string;
  ingredients?: IngredientAdd[];
}

export type ProductFilters = {
  q?: string;
  category?: string;
  page?: number; // 1-based
  pageSize?: number; // default 12
  sort?: 'name' | '-name' | 'price' | '-price';
  onPageChange?: (nextPage: number) => void;
};

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

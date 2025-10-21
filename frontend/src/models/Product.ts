export type FoodCategory = 'burger' | 'pizza' | 'coffee' | 'drink' | 'salad' | 'dessert' | 'side';

export interface Product {
  id: number;
  name: string;
  category: FoodCategory;
  price: number; // currency units
  description: string; // short marketing copy / details
  stock: number; // integer >= 0 (units available)
  imageUrl?: string;
  createdAt: string; // ISO string
}

export type ProductFilters = {
  q?: string;
  category?: FoodCategory;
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

export type IngredientProps = {
  name: string;
  quantity: number;
  id: number;
};

export type FoodCategory =
  | "burger"
  | "pizza"
  | "coffee"
  | "drink"
  | "salad"
  | "dessert"
  | "side";

export interface Product {
  id: number;
  name: string;
  category: FoodCategory;
  price: number;          // currency units
  imageUrl?: string;
  vendorName?: string;    // e.g., the kitchen/restaurant name
  spicyLevel?: 0 | 1 | 2 | 3; // 0 none, 3 very spicy
  calories?: number;
  diets?: Array<"vegan" | "vegetarian" | "gluten-free">;
  createdAt: string;      // ISO string
  updatedAt?: string;
}

export type ProductFilters = {
  q?: string;
  category?: FoodCategory;
  diet?: "vegan" | "vegetarian" | "gluten-free";
  spicyMax?: 0 | 1 | 2 | 3;
  page?: number;          // 1-based
  pageSize?: number;      // default 12
  sort?: "name" | "-name" | "price" | "-price";
  // internal callback used by ProductList pagination
  onPageChange?: (nextPage: number) => void;
};

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}


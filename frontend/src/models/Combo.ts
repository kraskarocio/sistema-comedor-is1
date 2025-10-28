export interface ComboProduct {
  productId: number;
  productName: string;
  quantity: number;
}

export interface Combo {
  id: number;
  name: string;
  description: string;
  price: number;
  urlImage?: string;
  ingredients: ComboProduct[];
  maxStockPossible: number;
}

export type ComboFilters = {
  q?: string;          // filtrar por nombre
  page?: number;
  pageSize?: number;
  sort?: "name" | "-name" | "price" | "-price";
  onPageChange?: (nextPage: number) => void; // UI callback
};

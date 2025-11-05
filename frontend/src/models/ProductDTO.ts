import { Product, ProductSchema } from "./Product";

type IngredientOfProduct = {
  ingredientId: number;
  ingredientName: string;
  quantity: number;
};
export interface ProductDTO {
  id: number;
  name: string;
  description: string;
  urlImage?: string;
  price: number;
  ingredients: IngredientOfProduct[];
  maxStockPossible: number;
	categories: number[];
}

export const isProduct = (raw: unknown): raw is Product =>
  ProductSchema.safeParse(raw).success;

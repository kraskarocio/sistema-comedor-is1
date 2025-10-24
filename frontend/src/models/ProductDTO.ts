type IngredientOfProduct = {
	ingredientId: number;
	ingredientName: string;
	quantity: number;
}

export interface ProductDTO {
  id: number;
  name: string;
  description: string;
  urlImage?: string;
  price: number;
  ingredients: IngredientOfProduct[];
  maxStockPossible: number;
}

export const isProductDTO = (x: unknown): x is ProductDTO =>
  typeof x === 'object' && x !== null && 'ingredients' in x && Array.isArray((x as object & {ingredients?: unknown}).ingredients);

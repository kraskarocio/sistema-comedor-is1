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
}

export const isProductDTO = (x: unknown): x is ProductDTO =>
  !!x &&
  typeof x === "object" &&
  "ingredients" in x &&
  Array.isArray(x.ingredients);
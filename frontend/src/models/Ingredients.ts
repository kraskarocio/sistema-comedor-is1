export interface Ingredient {
  id: number;
  name: string;
  stock: number;
}

export interface IngredientAdd {
  name: string;
  quantity: number;
  id: number;
}

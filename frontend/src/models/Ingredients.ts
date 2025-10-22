export interface Ingredient {
  ingredientId: number;
  price: number;
}

export interface IngredientAdd {
  name?: string;
  quantity: number;
  ingredientId: number;
}

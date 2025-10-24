export type Ingredient = {
  id: string; // pk
  name: string; // unique
  description: string;
  stock: number; // int >= 0
};

export type IngredientInput = Omit<Ingredient, "id">;

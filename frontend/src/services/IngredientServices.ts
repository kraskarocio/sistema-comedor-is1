// services/IngredientServices.ts
import type { IngredientInput } from '../models/Ingredient';

export function createIngredientReq(input: IngredientInput, token: string) {
  return fetch('/api/ingredients', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    credentials: 'include',
    body: JSON.stringify({
      name: input.name.trim(),
      stock: input.stock,
    }),
  });
}

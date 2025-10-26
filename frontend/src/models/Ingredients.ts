import { z } from 'zod';

export const IngredientSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().nonempty('Required field').max(100, 'Name must not exceed 100 characters'),
  stock: z.number().int().min(0, 'The stock cannot be negative'),
});

export const IngredientCreateSchema = IngredientSchema.omit({
  id: true,
});

export const IngredientUpdateSchema = IngredientSchema.partial().extend({
  id: z.number().int().positive(),
});

export const IngredientDeleteSchema = z.object({
  id: z.number().int().positive(),
});

export interface IngredientPagedResult {
  content: Ingredient[];
  totalIngredients: number;
  totalPages: number;
  number: number;
  size: number;
}

export type IngredientDelete = z.infer<typeof IngredientDeleteSchema>;
export type Ingredient = z.infer<typeof IngredientSchema>;
export type IngredientCreate = z.infer<typeof IngredientCreateSchema>;
export type IngredientUpdate = z.infer<typeof IngredientUpdateSchema>;

export const IngredientPagedResultSchema = z.object({
  content: IngredientSchema.array(),
  totalIngredients: z.number(),
  totalPages: z.number(),
  number: z.number(),
  size: z.number(),
});

import { z } from 'zod';

export const IngredientSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().nonempty('Required field').max(100, 'Name must not exceed 100 characters'),
  stock: z
    .number({
      message: 'Required field',
    })
    .int('Stock must be an integer (no decimals)')
    .min(0, 'The stock cannot be negative'),
});

const _IngredientCreateSchema = IngredientSchema.omit({
  id: true,
});

export const IngredientCreateSchema = _IngredientCreateSchema.extend({
  stock: z
    .number({ message: 'Required field' })
    .int('Stock must be an integer (no decimals)')
    .min(1, 'Stock must be at least 1 to proceed'),
});

const _IngredientUpdateSchema = IngredientSchema.partial().extend({
  id: z.number().int().positive(),
});

export const IngredientUpdateSchema = _IngredientUpdateSchema.extend({
  stock: z
    .number({ message: 'Required field' })
    .int('Stock must be an integer (no decimals)')
    .min(1, 'Stock must be at least 1 to proceed'),
});

export const IngredientDeleteSchema = z.object({
  id: z.number().int().positive(),
});

export type IngredientDelete = z.infer<typeof IngredientDeleteSchema>;
export type Ingredient = z.infer<typeof IngredientSchema>;
export type IngredientCreate = z.infer<typeof IngredientCreateSchema>;
export type IngredientUpdate = z.infer<typeof IngredientUpdateSchema>;

export const IngredientPagedResultSchema = z
  .object({
    content: IngredientSchema.array(),
    totalElements: z.number(),
    totalPages: z.number(),
    number: z.number(),
    size: z.number(),
  })
  .loose();

export type IngredientPagedResult = z.infer<typeof IngredientPagedResultSchema>;

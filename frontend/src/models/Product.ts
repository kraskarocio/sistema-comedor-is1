import { z } from 'zod';

export const IngredientForProductSchema = z.object({
  ingredientId: z.number(),
  ingredientName: z.string().nonempty('Ingredient name is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
});

export const ProductSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().nonempty('Required field').max(100, 'Name must not exceed 100 characters'),
  description: z.string().nonempty('Required field').max(500, 'Description must not exceed 500 characters'),
  urlImage: z.string(),
  price: z
    .number({
      message: 'Required field',
    })
    .int('Price must be an integer (no decimals)')
    .min(0, 'The price cannot be negative'),
  ingredients: z.array(IngredientForProductSchema).min(1, 'At least one ingredient is required'),
  maxStockPossible: z.number().int().min(0, 'The stock cannot be negative'),
});

export const ProductFormInitialSchema = ProductSchema.partial().extend({
  id: z.number().int().positive(),
});

export const IngredientForProductCreateSchema = z.object({
  ingredientId: z.number().int().positive(),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
});

export const ProductCreateSchema = ProductSchema.omit({
  id: true,
  maxStockPossible: true,
}).extend({
  ingredients: z.array(IngredientForProductCreateSchema).min(1, 'At least one ingredient is required'),
});

export const ProductUpdateSchema = ProductSchema.partial()
  .extend({
    id: z.number().int().positive(),
  })
  .extend({
    ingredients: z.array(IngredientForProductCreateSchema).min(1, 'At least one ingredient is required'),
  });

export const ProductDeleteSchema = z.object({
  id: z.number().int().positive(),
});

export type ProductDelete = z.infer<typeof ProductDeleteSchema>;
export type Product = z.infer<typeof ProductSchema>;
export type ProductCreate = z.infer<typeof ProductCreateSchema>;
export type ProductUpdate = z.infer<typeof ProductUpdateSchema>;
export type IngredientForProduct = z.infer<typeof IngredientForProductSchema>;
export type ProductFormInitialSchema = z.infer<typeof ProductFormInitialSchema>;

export const ProductPagedResultSchema = z
  .object({
    content: ProductSchema.array(),
    totalElements: z.number(),
    totalPages: z.number(),
    number: z.number(),
    size: z.number(),
  })
  .loose();

export type ProductPagedResult = z.infer<typeof ProductPagedResultSchema>;

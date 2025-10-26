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
  urlImage: z.url({ message: 'Must be a valid URL' }),
  price: z.any().refine((val): val is number => typeof val === 'number', {
    message: 'Price must be a number',
  }),
  ingredients: z.array(IngredientForProductSchema).min(1, 'At least one ingredient is required'),
  maxStockPossible: z.number().int().min(0, 'The stock cannot be negative'),
});

export const ProductCreateSchema = ProductSchema.omit({
  id: true,
  maxStockPossible: true,
});

export const ProductUpdateSchema = ProductSchema.partial().extend({
  id: z.number().int().positive(),
});

export const ProductDeleteSchema = z.object({
  id: z.number().int().positive(),
});

export type ProductDelete = z.infer<typeof ProductDeleteSchema>;
export type Product = z.infer<typeof ProductSchema>;
export type ProductCreate = z.infer<typeof ProductCreateSchema>;
export type ProductUpdate = z.infer<typeof ProductUpdateSchema>;
export type IngredientForProduct = z.infer<typeof IngredientForProductSchema>;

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

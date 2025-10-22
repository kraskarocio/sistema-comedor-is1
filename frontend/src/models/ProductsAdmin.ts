import { z } from 'zod';

export const AddProductRequestSchema = z.object({
  name: z.string().nonempty('Required field').max(100, 'Name must not exceed 100 characters'),
  description: z.string().nonempty('Required field').max(500, 'Description must not exceed 500 characters'),
  imageUrl: z.url({ message: 'Must be a valid URL' }),
  price: z.any().refine((val): val is number => typeof val === 'number', {
    message: 'Price must be a number',
  }),
  ingredients: z
    .array(
      z.object({
        ingredientId: z.number(),
        name: z.string().nonempty('Ingredient name is required'),
        quantity: z.number().min(1, 'Quantity must be at least 1'),
      }),
    )
    .min(1, 'At least one ingredient is required'),
});

export type AddProductRequest = z.infer<typeof AddProductRequestSchema>;

export const ApiResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

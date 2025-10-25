import { z } from 'zod';

export interface ProductForTable {
  id: number;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  description: string;
  stock: number;
}

export const AddProductRequestSchema = z.object({
  name: z.string().nonempty('Required field').max(100, 'Name must not exceed 100 characters'),
  description: z.string().nonempty('Required field').max(500, 'Description must not exceed 500 characters'),
  image_url: z.url({ message: 'Must be a valid URL' }),
  price: z.string().nonempty('Required field'),
  ingredients: z.string().nonempty('Required field'),
});

export type AddProductRequest = z.infer<typeof AddProductRequestSchema>;

export const ApiResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

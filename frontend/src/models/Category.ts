import { Category } from '@mui/icons-material';
import { z } from 'zod';

export const CategorySchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
});

export const CategoryCreateSchema = CategorySchema.omit({id: true,});

export const CategoryUpdateSchema = CategorySchema.partial()
  .extend({
    id: z.number().int().positive(),
  });

export const CategoryDeleteSchema = z.object({
  id: z.number().int().positive(),
});

export const CategoryFormInitialSchema = CategorySchema.partial().extend({
  id: z.number().int().positive(),
});

export type Category = z.infer<typeof CategorySchema>;
export type CategoryDelete = z.infer<typeof CategoryDeleteSchema>;
export type CategoryCreate = z.infer<typeof CategoryCreateSchema>;
export type CategoryUpdate = z.infer<typeof CategoryUpdateSchema>;
export type CategoryFormInitial = z.infer<typeof CategoryFormInitialSchema>;

export const CategoryPagedResultSchema = z
  .object({
    content: CategorySchema.array(),
    totalElements: z.number(),
    totalPages: z.number(),
    number: z.number(),
    size: z.number(),
  })
  .loose();

export type CategoryPagedResult = z.infer<typeof CategoryPagedResultSchema>;

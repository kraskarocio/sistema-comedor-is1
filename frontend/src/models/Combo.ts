import { z } from 'zod';

export const ProductForComboSchema = z.object({
  productId: z.number().int().positive(),
  productName: z.string().nonempty('Product name is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
});

export const CategoryForComboSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
});

export const ComboSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().nonempty('Required field').max(100, 'Name must not exceed 100 characters'),
  description: z.string().nonempty('Required field').max(500, 'Description must not exceed 500 characters'),
  // urlImage: z.url({ message: 'Must be a valid URL' }),
  urlImage: z.string(),
  price: z
    .number({
      message: 'Required field',
    })
    .gt(0, 'The price must be greater than zero'),
  products: z.array(ProductForComboSchema).min(1, 'At least one product is required'),
  maxStockPossible: z.number().int().min(0, 'The stock cannot be negative'),
  categories: z.array(CategoryForComboSchema),
});

export const ComboFormInitialSchema = ComboSchema.partial().extend({
  id: z.number().int().positive(),
});

export const ProductForComboCreateSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
});

export const ComboCreateSchema = ComboSchema.omit({
  id: true,
  maxStockPossible: true,
  categories: true,
}).extend({
  products: z.array(ProductForComboCreateSchema).min(1, 'At least one product is required'),
  categoryIds: z.array(z.number().int().positive()).min(1, 'At least one category is required'),
});

export const ComboUpdateSchema = ComboSchema.partial()
  .omit({
    categories: true,
  })
  .extend({
    id: z.number().int().positive(),
  })
  .extend({
    products: z.array(ProductForComboCreateSchema).min(1, 'At least one product is required'),
    categoryIds: z.array(z.number().int().positive()).min(1, 'At least one category is required'),
  });

export const ComboDeleteSchema = z.object({
  id: z.number().int().positive(),
});

export type Combo = z.infer<typeof ComboSchema>;
export type ComboCreate = z.infer<typeof ComboCreateSchema>;
export type ComboUpdate = z.infer<typeof ComboUpdateSchema>;
export type ComboDelete = z.infer<typeof ComboDeleteSchema>;
export type ProductForCombo = z.infer<typeof ProductForComboSchema>;
export type ComboFormInitial = z.infer<typeof ComboFormInitialSchema>;
export type CategoryForCombo = z.infer<typeof CategoryForComboSchema>;

export const ComboPagedResultSchema = z
  .object({
    content: ComboSchema.array(),
    totalElements: z.number(),
    totalPages: z.number(),
    number: z.number(),
    size: z.number(),
  })
  .loose();

export type ComboPagedResult = z.infer<typeof ComboPagedResultSchema>;

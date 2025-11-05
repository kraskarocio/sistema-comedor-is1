import { z } from 'zod';

const OrderSchema = z.object({
  id: z.number(),
  user: z.object({
    id: z.number(),
    username: z.string(),
  }),
  items: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      quantity: z.number(),
    }),
  ),
  status: z.enum(['pending', 'confirmed', 'picked_up', 'delivered', 'cancelled']),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Order = z.infer<typeof OrderSchema>;

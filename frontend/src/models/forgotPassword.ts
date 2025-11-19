import { z } from 'zod';

export const forgotPasswordRequestSchema = z.object({
  email: z.string().nonempty('Required field'),
});


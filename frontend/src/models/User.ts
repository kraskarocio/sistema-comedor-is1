import { z } from 'zod';

export const UserSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().nonempty('Required field'),
  email: z.string().nonempty('Required field').email('Invalid email address'),
  password: z
    .string()
    .nonempty('Required field')
    .min(8, 'Password must be at least 8 characters long')
    .regex(/^[A-Za-z0-9]+$/, 'Password must contain only letters and numbers')
    .regex(/\d/, 'Password must contain at least one number'),
  role: z.string(),
  name: z.string().nonempty('Required field'),
  surname: z.string().nonempty('Required field'),
  age: z
    .number({
      message: 'Required field',
    })
    .int('Stock must be an integer')
    .min(1, 'Should be positive number'),
  gender: z.string().nonempty('Required field'),
  address: z.string().nonempty('Required field'),
  imageUrl: z.string(),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().nonempty('Required field').email('Invalid email address'),
});

export const ResetPasswordSchema = z.object({
  password: z
    .string()
    .nonempty('Required field')
    .min(8, 'Password must be at least 8 characters long')
    .regex(/^[A-Za-z0-9]+$/, 'Password must contain only letters and numbers')
    .regex(/\d/, 'Password must contain at least one number'),
});

export const UserCreateSchema = UserSchema.omit({
  id: true,
});

export type UserCreate = z.infer<typeof UserCreateSchema>;

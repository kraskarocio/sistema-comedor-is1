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
    .min(1, 'Should be positive number')
    .max(120, 'Error input age'),
  gender: z.string().nonempty('Required field'),
  address: z.string().nonempty('Required field'),
  imageUrl: z.string(),
});

export const UserCreateSchema = UserSchema.omit({
  id: true,
});

export const UserUpdateSchema = UserSchema.omit({ password: true });

export const UserCreateResponseSchema = UserSchema.omit({ password: true });

export const UserDeleteSchema = z.object({
  id: z.number().int().positive(),
});

export const PasswordResetResponseSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(1),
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

export const UserPagedResultSchema = z
  .object({
    content: UserCreateResponseSchema.array(),
    totalElements: z.number(),
    totalPages: z.number(),
    number: z.number(),
    size: z.number(),
  })
  .loose();

export type User = z.infer<typeof UserSchema>;
export type UserCreate = z.infer<typeof UserCreateSchema>;
export type UserCreateResponse = z.infer<typeof UserCreateResponseSchema>;
export type UserUpdate = z.infer<typeof UserUpdateSchema>;
export type UserDelete = z.infer<typeof UserDeleteSchema>;
export type UserPagedResult = z.infer<typeof UserPagedResultSchema>;
export type PasswordResetResponse = z.infer<typeof PasswordResetResponseSchema>;

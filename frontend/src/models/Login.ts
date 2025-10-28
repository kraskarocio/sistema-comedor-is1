import { z } from 'zod';

export const SignupRequestSchema = z.object({
  username: z.string().nonempty('Required field'),
  email: z.string().nonempty('Required field').email('Invalid email address'),
  password: z
    .string()
    .nonempty('Required field')
    .min(8, 'Password must be at least 8 characters long')
    .regex(/^[A-Za-z0-9]+$/, 'Password must contain only letters and numbers')
    .regex(/\d/, 'Password must contain at least one number'),
  role: z.string(),
  nombre: z.string().nonempty('Required field'),
  apellido: z.string().nonempty('Required field'),
  edad: z.string().nonempty('Required field'),
  genero: z.string().nonempty('Required field'),
  domicilio: z.string().nonempty('Required field'),
  image: z.string(),
});

export type SignupRequest = z.infer<typeof SignupRequestSchema>;

const generic_error_password = 'Invalid password';
export const LoginRequestSchema = z.object({
  email: z.string().nonempty('Required field').email('Invalid email address'),
  password: z
    .string()
    .nonempty('Required field')
    .min(8, generic_error_password)
    .regex(/^[A-Za-z0-9]+$/, generic_error_password)
    .regex(/\d/, generic_error_password),
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const AuthResponseSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

export type AuthResponse = z.infer<typeof AuthResponseSchema>;

import { z } from 'zod';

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

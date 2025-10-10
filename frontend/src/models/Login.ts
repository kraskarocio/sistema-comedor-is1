import { z } from "zod";

export const LoginRequestSchema = z.object({
  username: z.string().min(1, "Username must not be empty"),
  password: z.string().min(1, "Password must not be empty"),
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const SignupRequestSchema = z.object({
  username: z.string().min(1, "Username must not be empty"),
  
  nombre: z.string().min(1, "Name must not be empty"),
  
  apellido: z.string().min(1, "Last name must not be empty"),
  
  email: z.string().email("Invalid email address"),
  
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .regex(/^[A-Za-z0-9]+$/, "Password must contain only letters and numbers")
    .regex(/\d/, "Password must contain at least one number"),
  
edad: z
  .string()
  .min(1, "Age must not be empty")     
  .transform((val) => Number(val))           
  .refine((val) => !isNaN(val) && val >= 12 && val <= 120, "Invalid Age"),

  genero: z.string().min(1, "Gender must not be empty"),
  
  domicilio: z.string().min(1, "Address must not be empty"),
  
  role: z.string(),
});

export type SignupRequest = z.infer<typeof SignupRequestSchema>;

export const AuthResponseSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

export type AuthResponse = z.infer<typeof AuthResponseSchema>;
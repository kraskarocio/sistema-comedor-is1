import { z } from 'zod';

export const EmployeeSchema = z.object({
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
  address: z.string().nonempty('Required field'),
  age: z
    .number({
      message: 'Required field',
    })
    .int('Stock must be an integer')
    .min(1, 'Should be positive number'),
  gender: z.string().nonempty('Required field'),
  image: z.string(),
});

export const EmployeeCreateSchema = EmployeeSchema.omit({
  id: true,
});

export const EmployeeUpdateSchema = EmployeeSchema.omit({
  password: true,
}).partial().extend({
  id: z.number().int().positive(),
});


export const EmployeeDeleteSchema = z.object({
  id: z.number().int().positive(),
});

export type Employee = z.infer<typeof EmployeeSchema>;
export type EmployeeCreate = z.infer<typeof EmployeeCreateSchema>;
export type EmployeeUpdate = z.infer<typeof EmployeeUpdateSchema>;
export type EmployeeDelete = z.infer<typeof EmployeeDeleteSchema>;

export const EmployeePagedResultSchema = z
  .object({
    content: EmployeeSchema.array(),
    totalElements: z.number(),
    totalPages: z.number(),
    number: z.number(),
    size: z.number(),
  })
  .loose();

export type EmployeePagedResult = z.infer<typeof EmployeePagedResultSchema>;

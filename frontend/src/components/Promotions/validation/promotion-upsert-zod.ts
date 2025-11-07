import { z } from 'zod';

import { actionSchema, whenSchema } from './promotion-zod';

export const combiningModeSchema = z.enum(['EXCLUSIVE', 'NORMAL', 'STACKABLE']);

const urlImageSchema = z.union([
  z.literal(''),
  z
    .string()
    .trim()
    .max(4000, { error: 'Maximum characters exceeded' })
    .pipe(z.url({ error: 'Invalid URL' })),
]);

const requiredIsoDateTime = z.preprocess(
  (v) => (v === '' || v == null ? undefined : v),
  z.iso.datetime({ offset: true }),
);

export const promotionUpsertSchema = z
  .object({
    name: z.string().min(1, { error: 'Name is required' }),
    priority: z.number().int().min(0, { error: 'Priority must be zero or positive' }),
    active: z.boolean(),
    urlImage: urlImageSchema,
    combiningMode: combiningModeSchema,
    startAt: requiredIsoDateTime,
    endAt: requiredIsoDateTime,
    when: whenSchema,
    action: actionSchema,
  })
  .superRefine((data, ctx) => {
    if (data.startAt && data.endAt && new Date(data.endAt) < new Date(data.startAt)) {
      ctx.addIssue({
        code: 'custom',
        message: 'End must be after Start',
        path: ['endAt'],
      });
    }
  });

import { z } from 'zod';

import type { ActionNode, ItemSelector, WhenNode } from '@/models/promotion-dsl';

/* -------------------------- Shared -------------------------- */
export const categoryKeySchema = z.union([
  z.object({ id: z.number().int().positive() }),
  z.object({ name: z.string().min(1) }),
]);

/* ---------------------- ItemSelector ------------------------ */
// variants
export const itemSelectorAnySchema = z.object({ op: z.literal('any') });
export const itemSelectorInCategorySchema = z.object({
  op: z.literal('inCategory'),
  category: categoryKeySchema,
});
export const itemSelectorProductIdSchema = z.object({
  op: z.literal('productId'),
  id: z.number().int().positive(),
});
export const itemSelectorComboIdSchema = z.object({
  op: z.literal('comboId'),
  id: z.number().int().positive(),
});

export const itemSelectorVariants = [
  itemSelectorAnySchema,
  itemSelectorInCategorySchema,
  itemSelectorProductIdSchema,
  itemSelectorComboIdSchema,
] as const;

export const itemSelectorSchema: z.ZodType<ItemSelector> = z.discriminatedUnion('op', itemSelectorVariants);

/* -------------------------- WHEN (Expr) --------------------- */
// leaf predicate variants
export const geSchema = z.object({
  op: z.literal('ge'),
  path: z.literal('cart.subtotal'),
  value: z.number().nonnegative(),
});
export const containsSchema = z.object({
  op: z.literal('contains'),
  path: z.literal('cart.categories'),
  value: z.string().min(1),
});
export const segmentInSchema = z.object({
  op: z.literal('segmentIn'),
  segments: z.array(z.string().min(1)).min(1),
});
export const dateBetweenSchema = z.object({
  op: z.literal('dateBetween'),
  startIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export const timeOfDayBetweenSchema = z.object({
  op: z.literal('timeOfDayBetween'),
  startHHmm: z.string().regex(/^\d{2}:\d{2}$/),
  endHHmm: z.string().regex(/^\d{2}:\d{2}$/),
});
export const itemInCategorySchema = z.object({
  op: z.literal('itemInCategory'),
  category: categoryKeySchema,
});
export const itemCountInCategoryAtLeastSchema = z.object({
  op: z.literal('itemCountInCategoryAtLeast'),
  category: categoryKeySchema,
  minLines: z.number().int().nonnegative(),
});
export const itemUnitsInCategoryAtLeastSchema = z.object({
  op: z.literal('itemUnitsInCategoryAtLeast'),
  category: categoryKeySchema,
  minUnits: z.number().int().nonnegative(),
});
export const dayOfWeekInSchema = z.object({
  op: z.literal('dayOfWeekIn'),
  days1to7: z.array(z.number().int().min(1).max(7)).min(1),
});

// combinators depend on recursion -> we use small factories
const andSchema = (self: z.ZodType<WhenNode>) => z.object({ op: z.literal('and'), args: z.array(self).min(1) });
const orSchema = (self: z.ZodType<WhenNode>) => z.object({ op: z.literal('or'), args: z.array(self).min(1) });
const notSchema = (self: z.ZodType<WhenNode>) => z.object({ op: z.literal('not'), arg: self });

const whenVariants = (self: z.ZodType<WhenNode>) =>
  [
    andSchema(self),
    orSchema(self),
    notSchema(self),
    geSchema,
    containsSchema,
    segmentInSchema,
    dateBetweenSchema,
    itemInCategorySchema,
    itemCountInCategoryAtLeastSchema,
    itemUnitsInCategoryAtLeastSchema,
    dayOfWeekInSchema,
    timeOfDayBetweenSchema,
  ] as const;

export const whenSchema: z.ZodType<WhenNode> = z.lazy(() => z.discriminatedUnion('op', whenVariants(whenSchema)));

/* --------------------------- ACTION ------------------------- */
// action variants
export const percentOffSchema = z.object({
  op: z.literal('percentOff'),
  percent: z.number().min(0).max(100),
  scopeCategory: z.string().min(1).nullable(),
  capCents: z.number().int().nonnegative().nullable(),
});

export const fixedOffSchema = z.object({
  op: z.literal('fixedOff'),
  amountCents: z.number().int().nonnegative(),
  scopeCategory: z.string().min(1).nullable(),
  capCents: z.number().int().nonnegative().nullable(),
});

export const percentOffOnItemsSchema = z.object({
  op: z.literal('percentOffOnItems'),
  percent: z.number().min(0).max(100),
  selector: itemSelectorSchema,
  capPerLineCents: z.number().int().nonnegative().nullable(),
  capTotalCents: z.number().int().nonnegative().nullable(),
});

export const fixedOffOnItemsSchema = z.object({
  op: z.literal('fixedOffOnItems'),
  offPerLineCents: z.number().int().nonnegative(),
  selector: itemSelectorSchema,
  perUnit: z.boolean(),
  capTotalCents: z.number().int().nonnegative().nullable(),
});

export const percentOffCheapestInSelectorSchema = z.object({
  op: z.literal('percentOffCheapestInSelector'),
  percent: z.number().min(0).max(100),
  selector: itemSelectorSchema,
  nCheapest: z.number().int().min(1),
  capPerLineCents: z.number().int().nonnegative().nullable(),
  capTotalCents: z.number().int().nonnegative().nullable(),
});

export const nForMInSelectorSchema = z.object({
  op: z.literal('nForMInSelector'),
  n: z.number().int().positive(),
  m: z.number().int().positive(),
  selector: itemSelectorSchema,
  capTotalCents: z.number().int().nonnegative().nullable(),
});

export const buyXGetYSchema = z.object({
  op: z.literal('buyXGetY'),
  x: z.number().int().positive(),
  y: z.number().int().positive(),
  qualifier: itemSelectorSchema,
  reward: itemSelectorSchema,
  capTotalCents: z.number().int().nonnegative().nullable(),
});

export const actionVariants = [
  percentOffSchema,
  fixedOffSchema,
  percentOffOnItemsSchema,
  fixedOffOnItemsSchema,
  percentOffCheapestInSelectorSchema,
  nForMInSelectorSchema,
  buyXGetYSchema,
] as const;

export const actionSchema: z.ZodType<ActionNode> = z.discriminatedUnion('op', actionVariants);

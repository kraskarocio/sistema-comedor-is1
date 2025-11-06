import { z } from 'zod';

import type { ActionNode, ItemSelector, WhenNode } from '@/models/promotion-dsl';

// shared
export const categoryKeySchema = z.union([
  z.object({ id: z.number().int().positive() }),
  z.object({ name: z.string().min(1) }),
]);

// ItemSelector
export const itemSelectorSchema: z.ZodType<ItemSelector> = z.discriminatedUnion('op', [
  z.object({ op: z.literal('any') }),
  z.object({ op: z.literal('inCategory'), category: categoryKeySchema }),
  z.object({ op: z.literal('productId'), id: z.number().int().positive() }),
  z.object({ op: z.literal('comboId'), id: z.number().int().positive() }),
]);

// WHEN (Expr)
export const whenSchema: z.ZodType<WhenNode> = z.lazy(() =>
  z.discriminatedUnion('op', [
    z.object({ op: z.literal('and'), args: z.array(whenSchema).min(1) }),
    z.object({ op: z.literal('or'), args: z.array(whenSchema).min(1) }),
    z.object({ op: z.literal('not'), arg: whenSchema }),
    z.object({ op: z.literal('ge'), path: z.literal('cart.subtotal'), value: z.number().nonnegative() }),
    z.object({ op: z.literal('contains'), path: z.literal('cart.categories'), value: z.string().min(1) }),
    z.object({ op: z.literal('segmentIn'), segments: z.array(z.string().min(1)).min(1) }),
    z.object({
      op: z.literal('dateBetween'),
      startIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      endIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
    z.object({ op: z.literal('itemInCategory'), category: categoryKeySchema }),
    z.object({
      op: z.literal('itemCountInCategoryAtLeast'),
      category: categoryKeySchema,
      minLines: z.number().int().nonnegative(),
    }),
    z.object({
      op: z.literal('itemUnitsInCategoryAtLeast'),
      category: categoryKeySchema,
      minUnits: z.number().int().nonnegative(),
    }),
    z.object({ op: z.literal('dayOfWeekIn'), days1to7: z.array(z.number().int().min(1).max(7)).min(1) }),
  ]),
);

// ACTION
export const actionSchema: z.ZodType<ActionNode> = z.discriminatedUnion('op', [
  z.object({
    op: z.literal('percentOff'),
    percent: z.number().min(0).max(100),
    scopeCategory: z.string().min(1).nullable(),
    capCents: z.number().int().nonnegative().nullable(),
  }),
  z.object({
    op: z.literal('fixedOff'),
    amountCents: z.number().int().nonnegative(),
    scopeCategory: z.string().min(1).nullable(),
    capCents: z.number().int().nonnegative().nullable(),
  }),
  z.object({
    op: z.literal('percentOffOnItems'),
    percent: z.number().min(0).max(100),
    selector: itemSelectorSchema,
    capPerLineCents: z.number().int().nonnegative().nullable(),
    capTotalCents: z.number().int().nonnegative().nullable(),
  }),
  z.object({
    op: z.literal('fixedOffOnItems'),
    offPerLineCents: z.number().int().nonnegative(),
    selector: itemSelectorSchema,
    perUnit: z.boolean(),
    capTotalCents: z.number().int().nonnegative().nullable(),
  }),
  z.object({
    op: z.literal('percentOffCheapestInSelector'),
    percent: z.number().min(0).max(100),
    selector: itemSelectorSchema,
    nCheapest: z.number().int().min(1),
    capPerLineCents: z.number().int().nonnegative().nullable(),
    capTotalCents: z.number().int().nonnegative().nullable(),
  }),
]);

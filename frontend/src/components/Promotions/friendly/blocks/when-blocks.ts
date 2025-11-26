import type { PredicateNode } from '@/models/promotion-dsl';

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';

export type BlockDef<T> = {
  id: string;
  label: string;
  defaultValue: T;
  toPredicate: (v: T) => PredicateNode;
  // optional runtime check
  validate?: (v: unknown) => asserts v is T;
};

// ---- Blocks ----

// ge("cart.subtotal", cents)
type SubtotalGe = { amount: number };
export const subtotalGe: BlockDef<SubtotalGe> = {
  id: 'subtotal_ge',
  label: 'Cart subtotal ≥ (cents)',
  defaultValue: { amount: 1000 },
  toPredicate: (v) => ({ op: 'ge', path: 'cart.subtotal', value: Number(v.amount) || 0 }),
  validate: (v): asserts v is SubtotalGe => {
    const amount = isObj(v) ? v['amount'] : undefined;
    if (typeof amount !== 'number') throw new Error('amount must be number');
  },
};

// contains("cart.categories", "id-or-name")
type CategoriesContains = { category: string };
export const categoriesContains: BlockDef<CategoriesContains> = {
  id: 'categories_contains',
  label: 'Cart contains category (id or name)',
  defaultValue: { category: '' },
  toPredicate: (v) => ({ op: 'contains', path: 'cart.categories', value: String(v.category ?? '').trim() }),
  validate: (v): asserts v is CategoriesContains => {
    const category = isObj(v) ? v['category'] : undefined;
    if (typeof category !== 'string') throw new Error('category must be string');
  },
};

// segmentIn([...])
type SegmentInVal = { segmentsCsv: string }; // UI-friendly, converts to string[]
export const segmentIn: BlockDef<SegmentInVal> = {
  id: 'segment_in',
  label: 'Customer segment in (csv)',
  defaultValue: { segmentsCsv: '' },
  toPredicate: (v) => ({
    op: 'segmentIn',
    segments: String(v.segmentsCsv || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  }),
};

// dateBetween
type DateBetweenVal = { startIso: string; endIso: string };
export const dateBetween: BlockDef<DateBetweenVal> = {
  id: 'date_between',
  label: 'Date between (yyyy-MM-dd)',
  defaultValue: { startIso: '', endIso: '' },
  toPredicate: (v) => ({ op: 'dateBetween', startIso: v.startIso, endIso: v.endIso }),
};

type TimeOfDayBetweenVal = { startHHmm: string; endHHmm: string };
export const timeOfDayBetween: BlockDef<TimeOfDayBetweenVal> = {
  id: 'time_of_day_between',
  label: 'Time of day between (HH:mm)',
  defaultValue: { startHHmm: '18:00', endHHmm: '23:59' },
  toPredicate: (v) => ({
    op: 'timeOfDayBetween',
    startHHmm: v.startHHmm,
    endHHmm: v.endHHmm,
  }),
  validate: (v): asserts v is TimeOfDayBetweenVal => {
    const obj = isObj(v) ? v : {};
    const start = obj['startHHmm'];
    const end = obj['endHHmm'];
    if (typeof start !== 'string') throw new Error('startHHmm must be string');
    if (typeof end !== 'string') throw new Error('endHHmm must be string');
  },
};

// itemInCategory (by id|name)
type CategoryKeyVal = { by: 'id' | 'name'; id?: number; name?: string };
export const itemInCategory: BlockDef<CategoryKeyVal> = {
  id: 'item_in_category',
  label: 'Item in category',
  defaultValue: { by: 'id', id: 1 },
  toPredicate: (v) => ({
    op: 'itemInCategory',
    category: v.by === 'id' ? { id: Number(v.id || 0) } : { name: String(v.name || '') },
  }),
};

// itemCountInCategoryAtLeast
type CountInCategoryVal = CategoryKeyVal & { minLines: number };
export const itemCountInCategoryAtLeast: BlockDef<CountInCategoryVal> = {
  id: 'item_count_in_category_at_least',
  label: 'Lines in category ≥',
  defaultValue: { by: 'id', id: 1, minLines: 1 },
  toPredicate: (v) => ({
    op: 'itemCountInCategoryAtLeast',
    category: v.by === 'id' ? { id: Number(v.id || 0) } : { name: String(v.name || '') },
    minLines: Math.max(0, Number(v.minLines || 0)),
  }),
};

// itemUnitsInCategoryAtLeast
type UnitsInCategoryVal = CategoryKeyVal & { minUnits: number };
export const itemUnitsInCategoryAtLeast: BlockDef<UnitsInCategoryVal> = {
  id: 'item_units_in_category_at_least',
  label: 'Units in category ≥',
  defaultValue: { by: 'id', id: 1, minUnits: 1 },
  toPredicate: (v) => ({
    op: 'itemUnitsInCategoryAtLeast',
    category: v.by === 'id' ? { id: Number(v.id || 0) } : { name: String(v.name || '') },
    minUnits: Math.max(0, Number(v.minUnits || 0)),
  }),
};

// dayOfWeekIn
type DayOfWeekVal = { days1to7: number[] };
export const dayOfWeekIn: BlockDef<DayOfWeekVal> = {
  id: 'day_of_week_in',
  label: 'Day of week in (1=Mon..7=Sun)',
  defaultValue: { days1to7: [6, 7] },
  toPredicate: (v) => ({ op: 'dayOfWeekIn', days1to7: (v.days1to7 ?? []).map(Number) }),
};

// ---- registry export ----
export const predicateBlocks = {
  subtotal_ge: subtotalGe,
  categories_contains: categoriesContains,
  segment_in: segmentIn,
  date_between: dateBetween,
  time_of_day_between: timeOfDayBetween,
  item_in_category: itemInCategory,
  item_count_in_category_at_least: itemCountInCategoryAtLeast,
  item_units_in_category_at_least: itemUnitsInCategoryAtLeast,
  day_of_week_in: dayOfWeekIn,
} as const;

export const allBlockOptions = Object.values(predicateBlocks).map((b) => ({
  id: b.id,
  label: b.label,
}));

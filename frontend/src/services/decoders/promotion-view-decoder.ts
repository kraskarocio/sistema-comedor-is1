import { actionSchema, whenSchema } from '@/components/Promotions/friendly/validation/promotion-zod';
import type { PromotionView } from '@/models/Promotion';
import type { ActionNode, ItemSelector, WhenNode } from '@/models/promotion-dsl';

type InCategorySelector = Extract<ItemSelector, { op: 'inCategory' }>;
type WhenAnd = Extract<WhenNode, { op: 'and' }>;
type WhenOr = Extract<WhenNode, { op: 'or' }>;
type WhenNot = Extract<WhenNode, { op: 'not' }>;
type WhenItemInCategory = Extract<WhenNode, { op: 'itemInCategory' }>;
type WhenItemCountInCategoryAtLeast = Extract<WhenNode, { op: 'itemCountInCategoryAtLeast' }>;
type WhenItemUnitsInCategoryAtLeast = Extract<WhenNode, { op: 'itemUnitsInCategoryAtLeast' }>;

// ---- helpers ----
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';
const parseMaybeJson = <T>(v: unknown): T => (typeof v === 'string' ? JSON.parse(v) : (v as T));

/** Keep only one of {id,name}; drop nulls */
function normalizeCategoryKey(v: unknown) {
  if (!isObj(v)) return v;
  const id = v.id as unknown;
  const name = v.name as unknown;

  if (typeof id === 'number' && Number.isFinite(id) && id > 0) return { id };
  if (typeof name === 'string' && name.trim().length > 0) return { name: name.trim() };
  // fallback: prefer name if present as string, else return as-is
  return name ? { name: String(name) } : v;
}

function normalizeSelector(sel: unknown): ItemSelector {
  const s = parseMaybeJson<ItemSelector>(sel);
  if (!isObj(s)) return s as ItemSelector;

  switch (s.op) {
    case 'inCategory':
      return { op: 'inCategory', category: normalizeCategoryKey(s.category) as InCategorySelector['category'] };
    default:
      return s as ItemSelector;
  }
}

function normalizeWhen(node: unknown): WhenNode {
  const w = parseMaybeJson<WhenNode>(node);
  if (!isObj(w)) return w as WhenNode;

  switch (w.op) {
    case 'itemInCategory':
      return { ...w, category: normalizeCategoryKey(w.category) as WhenItemInCategory['category'] };
    case 'itemCountInCategoryAtLeast':
      return { ...w, category: normalizeCategoryKey(w.category) as WhenItemCountInCategoryAtLeast['category'] };
    case 'itemUnitsInCategoryAtLeast':
      return { ...w, category: normalizeCategoryKey(w.category) as WhenItemUnitsInCategoryAtLeast['category'] };
    // boolean combinators: recurse
    case 'and': {
      const n = w as WhenAnd;
      return { ...n, args: n.args.map(normalizeWhen) };
    }
    case 'or': {
      const n = w as WhenOr;
      return { ...n, args: n.args.map(normalizeWhen) };
    }
    case 'not': {
      const n = w as WhenNot;
      return { ...n, arg: normalizeWhen(n.arg) };
    }
    default:
      return w as WhenNode;
  }
}

function normalizeAction(act: unknown): ActionNode {
  const a = parseMaybeJson<ActionNode>(act);
  if (!isObj(a)) return a as ActionNode;

  switch (a.op) {
    case 'percentOffOnItems':
      return { ...a, selector: normalizeSelector(a.selector) };
    case 'fixedOffOnItems':
      return { ...a, selector: normalizeSelector(a.selector) };
    case 'percentOffCheapestInSelector':
      return { ...a, selector: normalizeSelector(a.selector) };
    case 'nForMInSelector':
      return { ...a, selector: normalizeSelector(a.selector) };
    case 'buyXGetY':
      return {
        ...a,
        qualifier: normalizeSelector(a.qualifier),
        reward: normalizeSelector(a.reward),
      };
    default:
      return a as ActionNode;
  }
}
export function decodePromotionViewList(raw: unknown): PromotionView[] {
  const arr = Array.isArray(raw) ? raw : [];
  return arr.map((pRaw): PromotionView => {
    const p = pRaw as Record<string, unknown>;
    const whenNormalized = normalizeWhen(p['when']);
    const actionNormalized = normalizeAction(p['action']);

    // Validate polymorphic parts right here (throws early if malformed)
    const when = whenSchema.parse(whenNormalized);
    const action = actionSchema.parse(actionNormalized);

    return {
      id: Number(p['id']),
      name: String(p['name'] ?? ''),
      priority: Number(p['priority'] ?? 0),
      active: !!p['active'],
      combiningMode: p['combiningMode'] as PromotionView['combiningMode'],
      startAt: (p['startAt'] ?? null) as PromotionView['startAt'],
      endAt: (p['endAt'] ?? null) as PromotionView['endAt'],
      urlImage: (p['urlImage'] ?? null) as PromotionView['urlImage'],
      when,
      action,
    };
  });
}

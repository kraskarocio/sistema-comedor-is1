import { actionSchema, whenSchema } from '@/components/Promotions/friendly/validation/promotion-zod';
import type { PromotionView } from '@/models/Promotion';
import type { ActionNode, ItemSelector, WhenNode } from '@/models/promotion-dsl';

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
      return { op: 'inCategory', category: normalizeCategoryKey(s.category) as any };
    default:
      return s as ItemSelector;
  }
}

function normalizeWhen(node: unknown): WhenNode {
  const w = parseMaybeJson<WhenNode>(node);
  if (!isObj(w)) return w as WhenNode;

  switch (w.op) {
    case 'itemInCategory':
      return { ...w, category: normalizeCategoryKey(w.category) as any };
    case 'itemCountInCategoryAtLeast':
      return { ...w, category: normalizeCategoryKey(w.category) as any };
    case 'itemUnitsInCategoryAtLeast':
      return { ...w, category: normalizeCategoryKey(w.category) as any };
    // boolean combinators: recurse
    case 'and':
      return { ...w, args: w.args.map(normalizeWhen) as any };
    case 'or':
      return { ...w, args: w.args.map(normalizeWhen) as any };
    case 'not':
      return { ...w, arg: normalizeWhen(w.arg) as any };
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
  return arr.map((p: any): PromotionView => {
    const whenNormalized = normalizeWhen(p.when);
    const actionNormalized = normalizeAction(p.action);

    // Validate polymorphic parts right here (throws early if malformed)
    const when = whenSchema.parse(whenNormalized);
    const action = actionSchema.parse(actionNormalized);

    return {
      id: Number(p.id),
      name: String(p.name ?? ''),
      priority: Number(p.priority ?? 0),
      active: !!p.active,
      combiningMode: p.combiningMode,
      startAt: p.startAt ?? null,
      endAt: p.endAt ?? null,
      urlImage: p.urlImage ?? null,
      when,
      action,
    };
  });
}

import * as React from 'react';

// ---- Types your backend already understands (shapes kept simple) ----
export type WhenNode =
  | { op: 'ge' | 'le' | 'eq' | 'contains' | 'in'; path: string; value: unknown } // <- unknown instead of any
  | { op: 'and' | 'or'; children: WhenNode[] };

export type ActionNode =
  | { op: 'percentOff'; percent: number; scopeCategory: number | null; capCents: number | null }
  | { op: 'amountOff'; cents: number }
  | { op: 'freeShipping' };

// ---- Generic block contracts ----
type BlockProps<V> = { value: V; onChange: (v: V) => void };

type ConditionBlock<V> = {
  id: string;
  label: string;
  defaultValue: V;
  toDsl: (value: V) => WhenNode;
  fromDsl?: (dsl: WhenNode) => V | null;
  Component: React.ComponentType<BlockProps<V>>;
};

export type ActionBlock<V> = {
  id: string;
  label: string;
  defaultValue: V;
  toDsl: (value: V) => ActionNode;
  fromDsl?: (dsl: ActionNode) => V | null;
  Component: React.ComponentType<BlockProps<V>>;
};

// ---- Concrete condition blocks ----

// 1) Subtotal ≥ amount
const SubtotalGeBlock: ConditionBlock<{ amount: number }> = {
  id: 'subtotal_ge',
  label: 'Cart subtotal ≥ amount',
  defaultValue: { amount: 1000 },
  toDsl: (v) => ({ op: 'ge', path: 'cart.subtotal', value: v.amount }),

  Component: function SubtotalGe({ value, onChange }) {
    return (
      <div style={{ display: 'flex', gap: 8 }}>
        <span>Subtotal ≥</span>
        <input
          type="number"
          value={value.amount}
          onChange={(e) => onChange({ ...value, amount: parseInt(e.target.value || '0', 10) })}
          style={{ width: 120 }}
        />
        <span>(cents)</span>
      </div>
    );
  },
};

// 2) Any item in category
const AnyItemInCategoryBlock: ConditionBlock<{ categoryId: number }> = {
  id: 'any_item_in_category',
  label: 'Any item is in category',
  defaultValue: { categoryId: 1 },
  toDsl: (v) => ({ op: 'contains', path: 'cart.itemCategoryIds', value: Number(v.categoryId) || 0 }),

  Component: function AnyItemInCategory({ value, onChange }) {
    return (
      <div style={{ display: 'flex', gap: 8 }}>
        <span>Any item in category</span>
        <input
          type="number"
          value={value.categoryId}
          onChange={(e) => onChange({ ...value, categoryId: parseInt(e.target.value || '0', 10) })}
          style={{ width: 120 }}
        />
      </div>
    );
  },
};

// ---- Concrete action blocks ----

// A) Percent off (optional category scope + cap)
export const PercentOffBlock: ActionBlock<{
  percent: number;
  scopeCategory: number | null;
  capCents: number | null;
}> = {
  id: 'percent_off',
  label: 'Percent off',
  defaultValue: { percent: 10, scopeCategory: null, capCents: null },
  toDsl: (v) => ({
    op: 'percentOff',
    percent: Number(v.percent) || 0,
    scopeCategory:
      v.scopeCategory != null && v.scopeCategory !== ('' as unknown as number) ? Number(v.scopeCategory) : null,
    capCents: v.capCents != null && v.capCents !== ('' as unknown as number) ? Number(v.capCents) : null,
  }),

  Component: function PercentOff({ value, onChange }) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'max-content 140px', gap: 8, alignItems: 'center' }}>
        <label>% off</label>
        <input
          type="number"
          value={value.percent}
          onChange={(e) => onChange({ ...value, percent: parseInt(e.target.value || '0', 10) })}
        />
        <label>Scope category (opt)</label>
        <input
          type="number"
          value={value.scopeCategory ?? ''}
          onChange={(e) =>
            onChange({ ...value, scopeCategory: e.target.value === '' ? null : parseInt(e.target.value, 10) })
          }
        />
        <label>Cap (cents, opt)</label>
        <input
          type="number"
          value={value.capCents ?? ''}
          onChange={(e) =>
            onChange({ ...value, capCents: e.target.value === '' ? null : parseInt(e.target.value, 10) })
          }
        />
      </div>
    );
  },
};

// ---- Export simple catalogs ----
// We intentionally **erase the generic V** here so a union of blocks can live together in one array.
// This avoids `any`, uses `unknown`, and sidesteps variance issues for `toDsl`/Component props.
export const CONDITION_BLOCKS: ReadonlyArray<ConditionBlock<unknown>> = [
  SubtotalGeBlock as unknown as ConditionBlock<unknown>,
  AnyItemInCategoryBlock as unknown as ConditionBlock<unknown>,
];

export const ACTION_BLOCKS: ReadonlyArray<ActionBlock<unknown>> = [PercentOffBlock as unknown as ActionBlock<unknown>];

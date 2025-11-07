import { Box, FormControlLabel, Stack, Switch, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import * as React from 'react';

import type { ActionSelection, UiSelector } from '../ui/types';

// -------------------- helpers --------------------
const numOrZero = (s: string) => {
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
};
const numOrNull = (s: string): number | null => (s.trim() === '' ? null : Number(s));

// ---------- generic typed block contract ----------
type ValueFor<ID extends ActionSelection['blockId']> = Extract<ActionSelection, { blockId: ID }>['value'];

export type ActionBlock<ID extends ActionSelection['blockId']> = {
  id: ID;
  label: string;
  /** fresh, mutable default */
  defaultValue: () => ValueFor<ID>;
  Component: React.FC<{
    value: ValueFor<ID>;
    onChange: (v: ValueFor<ID>) => void;
  }>;
};

// -------------------- Selector editor --------------------
const SelectorEditor: React.FC<{
  value: UiSelector;
  onChange: (v: UiSelector) => void;
}> = ({ value, onChange }) => {
  return (
    <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap' }}>
      <ToggleButtonGroup
        size="small"
        exclusive
        value={value.kind}
        onChange={(_, k: UiSelector['kind'] | null) => {
          if (!k) return;
          switch (k) {
            case 'any':
              onChange({ kind: 'any' });
              break;
            case 'inCategory':
              onChange({ kind: 'inCategory', by: 'id', id: 1 });
              break;
            case 'productId':
              onChange({ kind: 'productId', id: 1 });
              break;
            case 'comboId':
              onChange({ kind: 'comboId', id: 1 });
              break;
          }
        }}
      >
        <ToggleButton value="any">Any</ToggleButton>
        <ToggleButton value="inCategory">In Category</ToggleButton>
        <ToggleButton value="productId">Product</ToggleButton>
        <ToggleButton value="comboId">Combo</ToggleButton>
      </ToggleButtonGroup>

      {value.kind === 'inCategory' && (
        <Stack direction="row" spacing={1} alignItems="center">
          <ToggleButtonGroup
            size="small"
            exclusive
            value={value.by}
            onChange={(_, by: 'id' | 'name' | null) => {
              if (!by) return;
              onChange(by === 'id' ? { kind: 'inCategory', by, id: 1 } : { kind: 'inCategory', by, name: '' });
            }}
          >
            <ToggleButton value="id">by id</ToggleButton>
            <ToggleButton value="name">by name</ToggleButton>
          </ToggleButtonGroup>

          {value.by === 'id' ? (
            <TextField
              size="small"
              label="Category ID"
              type="number"
              value={value.id ?? 1}
              onChange={(e) => onChange({ ...value, id: numOrZero(e.target.value) })}
            />
          ) : (
            <TextField
              size="small"
              label="Category name"
              value={value.name ?? ''}
              onChange={(e) => onChange({ ...value, name: e.target.value })}
            />
          )}
        </Stack>
      )}

      {value.kind === 'productId' && (
        <TextField
          size="small"
          label="Product ID"
          type="number"
          value={value.id}
          onChange={(e) => onChange({ kind: 'productId', id: numOrZero(e.target.value) })}
        />
      )}

      {value.kind === 'comboId' && (
        <TextField
          size="small"
          label="Combo ID"
          type="number"
          value={value.id}
          onChange={(e) => onChange({ kind: 'comboId', id: numOrZero(e.target.value) })}
        />
      )}
    </Stack>
  );
};

// -------------------- Block UIs --------------------

const PercentOffUI: ActionBlock<'percent_off'>['Component'] = ({ value, onChange }) => (
  <Stack spacing={1.25}>
    <TextField
      label="Percent"
      type="number"
      value={value.percent}
      onChange={(e) => onChange({ ...value, percent: numOrZero(e.target.value) })}
      size="small"
    />
    <TextField
      label="Scope category (id or name)"
      value={value.scopeCategory ?? ''}
      onChange={(e) => onChange({ ...value, scopeCategory: e.target.value || null })}
      size="small"
    />
    <TextField
      label="Cap (cents)"
      type="number"
      value={value.capCents ?? ''}
      onChange={(e) => onChange({ ...value, capCents: numOrNull(e.target.value) })}
      size="small"
    />
  </Stack>
);

const FixedOffUI: ActionBlock<'fixed_off'>['Component'] = ({ value, onChange }) => (
  <Stack spacing={1.25}>
    <TextField
      label="Amount (cents)"
      type="number"
      value={value.amountCents}
      onChange={(e) => onChange({ ...value, amountCents: Math.max(0, numOrZero(e.target.value)) })}
      size="small"
    />
    <TextField
      label="Scope category (id or name)"
      value={value.scopeCategory ?? ''}
      onChange={(e) => onChange({ ...value, scopeCategory: e.target.value || null })}
      size="small"
    />
    <TextField
      label="Cap (cents)"
      type="number"
      value={value.capCents ?? ''}
      onChange={(e) => onChange({ ...value, capCents: numOrNull(e.target.value) })}
      size="small"
    />
  </Stack>
);

const PercentOffOnItemsUI: ActionBlock<'percent_off_on_items'>['Component'] = ({ value, onChange }) => (
  <Stack spacing={1.25}>
    <TextField
      label="Percent"
      type="number"
      value={value.percent}
      onChange={(e) => onChange({ ...value, percent: numOrZero(e.target.value) })}
      size="small"
    />
    <Box>
      <Box sx={{ mb: 0.5, fontSize: 12, color: 'text.secondary' }}>Selector</Box>
      <SelectorEditor value={value.selector} onChange={(sel) => onChange({ ...value, selector: sel })} />
    </Box>
    <TextField
      label="Cap per line (cents)"
      type="number"
      value={value.capPerLineCents ?? ''}
      onChange={(e) => onChange({ ...value, capPerLineCents: numOrNull(e.target.value) })}
      size="small"
    />
    <TextField
      label="Cap total (cents)"
      type="number"
      value={value.capTotalCents ?? ''}
      onChange={(e) => onChange({ ...value, capTotalCents: numOrNull(e.target.value) })}
      size="small"
    />
  </Stack>
);

const FixedOffOnItemsUI: ActionBlock<'fixed_off_on_items'>['Component'] = ({ value, onChange }) => (
  <Stack spacing={1.25}>
    <TextField
      label="Off per line (cents)"
      type="number"
      value={value.offPerLineCents}
      onChange={(e) => onChange({ ...value, offPerLineCents: Math.max(0, numOrZero(e.target.value)) })}
      size="small"
    />
    <Box>
      <Box sx={{ mb: 0.5, fontSize: 12, color: 'text.secondary' }}>Selector</Box>
      <SelectorEditor value={value.selector} onChange={(sel) => onChange({ ...value, selector: sel })} />
    </Box>
    <FormControlLabel
      control={<Switch checked={value.perUnit} onChange={(e) => onChange({ ...value, perUnit: e.target.checked })} />}
      label="Apply per unit (else per line)"
    />
    <TextField
      label="Cap total (cents)"
      type="number"
      value={value.capTotalCents ?? ''}
      onChange={(e) => onChange({ ...value, capTotalCents: numOrNull(e.target.value) })}
      size="small"
    />
  </Stack>
);

const PercentOffCheapestUI: ActionBlock<'percent_off_cheapest_in_selector'>['Component'] = ({ value, onChange }) => (
  <Stack spacing={1.25}>
    <TextField
      label="Percent"
      type="number"
      value={value.percent}
      onChange={(e) => onChange({ ...value, percent: numOrZero(e.target.value) })}
      size="small"
    />
    <Box>
      <Box sx={{ mb: 0.5, fontSize: 12, color: 'text.secondary' }}>Selector</Box>
      <SelectorEditor value={value.selector} onChange={(sel) => onChange({ ...value, selector: sel })} />
    </Box>
    <TextField
      label="N cheapest lines"
      type="number"
      value={value.nCheapest}
      onChange={(e) => onChange({ ...value, nCheapest: Math.max(1, numOrZero(e.target.value)) })}
      size="small"
    />
    <TextField
      label="Cap per line (cents)"
      type="number"
      value={value.capPerLineCents ?? ''}
      onChange={(e) => onChange({ ...value, capPerLineCents: numOrNull(e.target.value) })}
      size="small"
    />
    <TextField
      label="Cap total (cents)"
      type="number"
      value={value.capTotalCents ?? ''}
      onChange={(e) => onChange({ ...value, capTotalCents: numOrNull(e.target.value) })}
      size="small"
    />
  </Stack>
);

const NForMInSelectorUI: ActionBlock<'n_for_m_in_selector'>['Component'] = ({ value, onChange }) => (
  <Stack spacing={1.25}>
    <TextField
      label="N (buy)"
      type="number"
      value={value.n}
      onChange={(e) => onChange({ ...value, n: Math.max(1, numOrZero(e.target.value)) })}
      size="small"
    />
    <TextField
      label="M (pay)"
      type="number"
      value={value.m}
      onChange={(e) => onChange({ ...value, m: Math.max(1, numOrZero(e.target.value)) })}
      size="small"
    />
    <Box>
      <Box sx={{ mb: 0.5, fontSize: 12, color: 'text.secondary' }}>Selector</Box>
      <SelectorEditor value={value.selector} onChange={(sel) => onChange({ ...value, selector: sel })} />
    </Box>
    <TextField
      label="Cap total (cents)"
      type="number"
      value={value.capTotalCents ?? ''}
      onChange={(e) => onChange({ ...value, capTotalCents: numOrNull(e.target.value) })}
      size="small"
    />
  </Stack>
);

// NEW: Buy X get Y (qualifier → reward)
const BuyXGetYUI: ActionBlock<'buy_x_get_y'>['Component'] = ({ value, onChange }) => (
  <Stack spacing={1.25}>
    <TextField
      label="X (qualifying units)"
      type="number"
      value={value.x}
      onChange={(e) => onChange({ ...value, x: Math.max(1, numOrZero(e.target.value)) })}
      size="small"
    />
    <TextField
      label="Y (free/reward units)"
      type="number"
      value={value.y}
      onChange={(e) => onChange({ ...value, y: Math.max(1, numOrZero(e.target.value)) })}
      size="small"
    />
    <Box>
      <Box sx={{ mb: 0.5, fontSize: 12, color: 'text.secondary' }}>Qualifier selector</Box>
      <SelectorEditor value={value.qualifier} onChange={(sel) => onChange({ ...value, qualifier: sel })} />
    </Box>
    <Box>
      <Box sx={{ mb: 0.5, fontSize: 12, color: 'text.secondary' }}>Reward selector</Box>
      <SelectorEditor value={value.reward} onChange={(sel) => onChange({ ...value, reward: sel })} />
    </Box>
    <TextField
      label="Cap total (cents)"
      type="number"
      value={value.capTotalCents ?? ''}
      onChange={(e) => onChange({ ...value, capTotalCents: numOrNull(e.target.value) })}
      size="small"
    />
  </Stack>
);

// -------------------- Registry --------------------
export const ACTION_BLOCKS_MAP = {
  percent_off: {
    id: 'percent_off',
    label: 'Percent off (cart/category)',
    defaultValue: () => ({ percent: 10, scopeCategory: null, capCents: null }),
    Component: PercentOffUI,
  },
  fixed_off: {
    id: 'fixed_off',
    label: 'Fixed off (cart/category)',
    defaultValue: () => ({ amountCents: 100, scopeCategory: null, capCents: null }),
    Component: FixedOffUI,
  },
  percent_off_on_items: {
    id: 'percent_off_on_items',
    label: 'Percent off on items',
    defaultValue: () => ({
      percent: 10,
      selector: { kind: 'any' as const },
      capPerLineCents: null,
      capTotalCents: null,
    }),
    Component: PercentOffOnItemsUI,
  },
  fixed_off_on_items: {
    id: 'fixed_off_on_items',
    label: 'Fixed off on items',
    defaultValue: () => ({
      offPerLineCents: 100,
      selector: { kind: 'any' as const },
      perUnit: false,
      capTotalCents: null,
    }),
    Component: FixedOffOnItemsUI,
  },
  percent_off_cheapest_in_selector: {
    id: 'percent_off_cheapest_in_selector',
    label: 'Percent off cheapest in selector',
    defaultValue: () => ({
      percent: 50,
      selector: { kind: 'any' as const },
      nCheapest: 1,
      capPerLineCents: null,
      capTotalCents: null,
    }),
    Component: PercentOffCheapestUI,
  },
  n_for_m_in_selector: {
    id: 'n_for_m_in_selector',
    label: 'N for M in selector',
    defaultValue: () => ({
      n: 2,
      m: 1,
      selector: { kind: 'any' as const },
      capTotalCents: null,
    }),
    Component: NForMInSelectorUI,
  },
  buy_x_get_y: {
    id: 'buy_x_get_y',
    label: 'Buy X get Y',
    defaultValue: () => ({
      x: 1,
      y: 1,
      qualifier: { kind: 'any' as const },
      reward: { kind: 'any' as const },
      capTotalCents: null,
    }),
    Component: BuyXGetYUI,
  },
} as const satisfies { [K in ActionSelection['blockId']]: ActionBlock<K> };

export const ACTION_BLOCKS = Object.values(ACTION_BLOCKS_MAP);

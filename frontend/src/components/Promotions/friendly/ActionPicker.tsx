import * as React from 'react';

import { ACTION_BLOCKS, ACTION_BLOCKS_MAP } from './blocks/action-blocks.registry';
import { makeDefaultSelection } from './ui/factories';
import type { ActionSelection } from './ui/types';

type Props = { action: ActionSelection; onChange: (a: ActionSelection) => void };

export function ActionPicker({ action, onChange }: Props) {
  const handleKindChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextId = e.target.value as ActionSelection['blockId'];
    onChange(makeDefaultSelection(nextId));
  };

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <select value={action.blockId} onChange={handleKindChange}>
        {ACTION_BLOCKS.map((b) => (
          <option key={b.id} value={b.id}>
            {b.label}
          </option>
        ))}
      </select>

      {renderBlock(action, onChange)}
    </div>
  );
}

function renderBlock(action: ActionSelection, onChange: (a: ActionSelection) => void) {
  switch (action.blockId) {
    case 'percent_off': {
      const { Component } = ACTION_BLOCKS_MAP.percent_off;
      return <Component value={action.value} onChange={(v) => onChange({ blockId: 'percent_off', value: v })} />;
    }
    case 'fixed_off': {
      const { Component } = ACTION_BLOCKS_MAP.fixed_off;
      return <Component value={action.value} onChange={(v) => onChange({ blockId: 'fixed_off', value: v })} />;
    }
    case 'percent_off_on_items': {
      const { Component } = ACTION_BLOCKS_MAP.percent_off_on_items;
      return (
        <Component value={action.value} onChange={(v) => onChange({ blockId: 'percent_off_on_items', value: v })} />
      );
    }
    case 'fixed_off_on_items': {
      const { Component } = ACTION_BLOCKS_MAP.fixed_off_on_items;
      return <Component value={action.value} onChange={(v) => onChange({ blockId: 'fixed_off_on_items', value: v })} />;
    }
    case 'percent_off_cheapest_in_selector': {
      const { Component } = ACTION_BLOCKS_MAP.percent_off_cheapest_in_selector;
      return (
        <Component
          value={action.value}
          onChange={(v) => onChange({ blockId: 'percent_off_cheapest_in_selector', value: v })}
        />
      );
    }
    case 'n_for_m_in_selector': {
      const { Component } = ACTION_BLOCKS_MAP.n_for_m_in_selector;
      return (
        <Component value={action.value} onChange={(v) => onChange({ blockId: 'n_for_m_in_selector', value: v })} />
      );
    }
    case 'buy_x_get_y': {
      const { Component } = ACTION_BLOCKS_MAP.buy_x_get_y;
      return <Component value={action.value} onChange={(v) => onChange({ blockId: 'buy_x_get_y', value: v })} />;
    }
  }
}

import * as React from 'react';

import { ACTION_BLOCKS, type ActionBlock } from './blocks';

type ActionSelection = { blockId: string; value: unknown };

type Props = {
  action: ActionSelection;
  onChange: (a: ActionSelection) => void;
};

export function ActionPicker({ action, onChange }: Props) {
  const getBlock = React.useCallback(
    (id: string): ActionBlock<unknown> | undefined => ACTION_BLOCKS.find((b) => b.id === id),
    [],
  );

  const block = getBlock(action.blockId);
  if (!block) return null; // or render an error state

  const BlockUI = block.Component;

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <select
        value={action.blockId}
        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
          const next = getBlock(e.target.value)!;
          onChange({ blockId: next.id, value: next.defaultValue });
        }}
      >
        {ACTION_BLOCKS.map((b) => (
          <option key={b.id} value={b.id}>
            {b.label}
          </option>
        ))}
      </select>

      <BlockUI value={action.value} onChange={(v: unknown) => onChange({ ...action, value: v })} />
    </div>
  );
}

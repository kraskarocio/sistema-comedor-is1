import * as React from 'react';

import { CONDITION_BLOCKS } from './blocks';
import type { WhenNode } from './blocks';

type Row = { blockId: string; value: any };

export function ConditionBuilder(props: { rows: Row[]; onChange: (rows: Row[]) => void }) {
  const { rows, onChange } = props;

  const blocksById = React.useMemo(() => Object.fromEntries(CONDITION_BLOCKS.map((b) => [b.id, b] as const)), []);

  const setRow = (i: number, r: Row) => onChange(rows.map((x, idx) => (idx === i ? r : x)));
  const addRow = () => {
    const first = CONDITION_BLOCKS[0];
    onChange([...rows, { blockId: first.id, value: first.defaultValue }]);
  };
  const removeRow = (i: number) => onChange(rows.filter((_, idx) => idx !== i));

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {rows.map((row, i) => {
        const block = blocksById[row.blockId];
        const BlockUI = block.Component;
        return (
          <div key={i} style={{ display: 'grid', gap: 8, border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select
                value={row.blockId}
                onChange={(e) => {
                  const next = blocksById[e.target.value];
                  setRow(i, { blockId: next.id, value: next.defaultValue });
                }}
              >
                {CONDITION_BLOCKS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
              <button onClick={() => removeRow(i)} aria-label="remove">
                Remove
              </button>
            </div>

            <BlockUI value={row.value} onChange={(v) => setRow(i, { ...row, value: v })} />
          </div>
        );
      })}

      <button onClick={addRow}>+ Add condition</button>
    </div>
  );
}

// Helper to build an AND node (or single) for saving
export function rowsToWhenDsl(rows: Row[]): WhenNode {
  const blocksById = Object.fromEntries(CONDITION_BLOCKS.map((b) => [b.id, b] as const));
  const nodes = rows.map((r) => blocksById[r.blockId].toDsl(r.value));
  if (nodes.length === 0) return { op: 'and', children: [] };
  if (nodes.length === 1) return nodes[0];
  return { op: 'and', children: nodes };
}

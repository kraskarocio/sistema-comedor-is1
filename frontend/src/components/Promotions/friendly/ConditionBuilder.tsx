import * as React from 'react';

import { CONDITION_BLOCKS } from './blocks';

type Row = { blockId: string; value: unknown };

type Props = { rows: Row[]; onChange: (rows: Row[]) => void };

export function ConditionBuilder({ rows, onChange }: Props) {
  const blocksById = React.useMemo(
    () =>
      Object.fromEntries(CONDITION_BLOCKS.map((b) => [b.id, b] as const)) as Record<
        string,
        (typeof CONDITION_BLOCKS)[number]
      >,
    [],
  );

  const setRow = React.useCallback(
    (i: number, r: Row) => {
      onChange(rows.map((x, idx) => (idx === i ? r : x)));
    },
    [rows, onChange],
  );

  const addRow = React.useCallback(() => {
    const first = CONDITION_BLOCKS[0];
    onChange([...rows, { blockId: first.id, value: first.defaultValue }]);
  }, [rows, onChange]);

  const removeRow = React.useCallback(
    (i: number) => {
      onChange(rows.filter((_, idx) => idx !== i));
    },
    [rows, onChange],
  );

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
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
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

            <BlockUI value={row.value} onChange={(v: unknown) => setRow(i, { ...row, value: v })} />
          </div>
        );
      })}

      <button onClick={addRow}>+ Add condition</button>
    </div>
  );
}

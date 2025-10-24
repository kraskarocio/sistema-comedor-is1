import { CONDITION_BLOCKS, type WhenNode } from './blocks';

export type Row = { blockId: string; value: unknown };

export function rowsToWhenDsl(rows: Row[]): WhenNode {
  const blocksById = Object.fromEntries(CONDITION_BLOCKS.map((b) => [b.id, b] as const)) as Record<
    string,
    (typeof CONDITION_BLOCKS)[number]
  >;
  const nodes = rows.map((r) => blocksById[r.blockId].toDsl(r.value));
  if (nodes.length === 0) return { op: 'and', children: [] };
  if (nodes.length === 1) return nodes[0];
  return { op: 'and', children: nodes };
}

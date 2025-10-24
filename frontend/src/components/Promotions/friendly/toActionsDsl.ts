import { ACTION_BLOCKS, type ActionNode } from './blocks';

export function toActionDsl(a: { blockId: string; value: unknown }): ActionNode {
  const block = ACTION_BLOCKS.find((b) => b.id === a.blockId);
  if (!block) throw new Error(`Unknown action blockId "${a.blockId}"`);
  return block.toDsl(a.value);
}

import { ACTION_BLOCKS_MAP } from '../blocks/action-blocks.registry';
import type { ActionSelection } from './types';

type BlockId = ActionSelection['blockId'];

/** Returns a correctly-paired discriminated union member */
export function makeDefaultSelection<K extends BlockId>(id: K): Extract<ActionSelection, { blockId: K }> {
  const b = ACTION_BLOCKS_MAP[id];
  return { blockId: b.id, value: b.defaultValue() } as Extract<ActionSelection, { blockId: K }>;
}

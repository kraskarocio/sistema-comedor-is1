import { predicateBlocks } from './when-blocks';

export type PredicateBlocks = typeof predicateBlocks;
export type PredicateBlockId = keyof PredicateBlocks;
export type PredicateBlockValue<K extends PredicateBlockId> = PredicateBlocks[K]['defaultValue'];

// Narrower, runtime-safe guard for indexing
export const isPredicateBlockId = (blockId: string): blockId is PredicateBlockId =>
  Object.prototype.hasOwnProperty.call(predicateBlocks, blockId);

export const getPredicateDef = <K extends PredicateBlockId>(id: K) => predicateBlocks[id];

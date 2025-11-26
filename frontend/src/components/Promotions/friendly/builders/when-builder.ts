import type { WhenNode } from '@/models/promotion-dsl';

import type { UiGroupAndOr, UiNode } from '../blocks/ui-tree';
import { predicateBlocks } from '../blocks/when-blocks';
import { PredicateBlockId, isPredicateBlockId } from '../blocks/when-types';

const MAX_DEPTH = 6;
const MAX_BREADTH = 32;

type AndNode = Extract<WhenNode, { op: 'and' }>;
type OrNode = Extract<WhenNode, { op: 'or' }>;

const isAnd = (n: WhenNode): n is AndNode => n.op === 'and';
const isOr = (n: WhenNode): n is OrNode => n.op === 'or';

export function buildWhenDsl(root: UiGroupAndOr): WhenNode {
  // Top-level special case: unwrap trivial groups so NOT/leaf can be a logical root.
  if (root.children.length === 0) {
    throw new Error('At least one condition is required.');
  }
  if (root.children.length === 1) {
    return buildAny(root.children[0], 0);
  }
  // Otherwise, emit AND/OR with normalized args.
  const args = root.children.slice(0, MAX_BREADTH).map((c) => buildAny(c, 1));
  const normalized = normalize(root.op, args);
  return root.op === 'and' ? { op: 'and', args: normalized } : { op: 'or', args: normalized };
}

// Internal: build any node (used recursively)
function buildAny(node: UiNode, depth: number): WhenNode {
  if (depth > MAX_DEPTH) throw new Error(`Condition nesting too deep (>${MAX_DEPTH})`);

  switch (node.kind) {
    case 'leaf': {
      if (!isPredicateBlockId(node.blockId)) {
        throw new Error(`Unknown block "${node.blockId}"`);
      }
      return buildLeaf(node.blockId, node.value);
    }
    case 'not':
      return { op: 'not', arg: buildAny(node.child, depth + 1) };
    case 'group': {
      const children = node.children.slice(0, MAX_BREADTH).map((c) => buildAny(c, depth + 1));
      const normalized = normalize(node.op, children);
      if (normalized.length === 0) {
        throw new Error('Empty group is not allowed.');
      }
      if (normalized.length === 1) return normalized[0];
      return node.op === 'and' ? { op: 'and', args: normalized } : { op: 'or', args: normalized };
    }
  }
}

function normalize(op: 'and' | 'or', nodes: WhenNode[]): WhenNode[] {
  const out: WhenNode[] = [];
  for (const n of nodes) {
    if (op === 'and' && isAnd(n)) out.push(...n.args);
    else if (op === 'or' && isOr(n)) out.push(...n.args);
    else out.push(n);
  }
  return out;
}

// Keyed helper to keep (blockId -> value) pairing, avoiding union call-signature intersection
function buildLeaf(blockId: PredicateBlockId, raw: unknown): WhenNode {
  switch (blockId) {
    case 'subtotal_ge': {
      const def = predicateBlocks.subtotal_ge;
      def.validate?.(raw);
      return def.toPredicate(raw as typeof def.defaultValue);
    }
    case 'categories_contains': {
      const def = predicateBlocks.categories_contains;
      def.validate?.(raw);
      return def.toPredicate(raw as typeof def.defaultValue);
    }
    case 'segment_in': {
      const def = predicateBlocks.segment_in;
      def.validate?.(raw);
      return def.toPredicate(raw as typeof def.defaultValue);
    }
    case 'date_between': {
      const def = predicateBlocks.date_between;
      def.validate?.(raw);
      return def.toPredicate(raw as typeof def.defaultValue);
    }
    case 'time_of_day_between': {
      const def = predicateBlocks.time_of_day_between;
      def.validate?.(raw);
      return def.toPredicate(raw as typeof def.defaultValue);
    }
    case 'item_in_category': {
      const def = predicateBlocks.item_in_category;
      def.validate?.(raw);
      return def.toPredicate(raw as typeof def.defaultValue);
    }
    case 'item_count_in_category_at_least': {
      const def = predicateBlocks.item_count_in_category_at_least;
      def.validate?.(raw);
      return def.toPredicate(raw as typeof def.defaultValue);
    }
    case 'item_units_in_category_at_least': {
      const def = predicateBlocks.item_units_in_category_at_least;
      def.validate?.(raw);
      return def.toPredicate(raw as typeof def.defaultValue);
    }
    case 'day_of_week_in': {
      const def = predicateBlocks.day_of_week_in;
      def.validate?.(raw);
      return def.toPredicate(raw as typeof def.defaultValue);
    }
    default: {
      // exhaustive guard if new keys are added
      const _exhaustive: never = blockId;
      throw new Error(`Unknown block "${_exhaustive}"`);
    }
  }
}

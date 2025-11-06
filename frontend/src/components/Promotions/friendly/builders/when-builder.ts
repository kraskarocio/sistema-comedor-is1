import type { WhenNode } from '@/models/promotion-dsl';

import type { UiGroupAndOr, UiNode } from '../blocks/ui-tree';
import { predicateBlocks } from '../blocks/when-blocks';

const MAX_DEPTH = 6;
const MAX_BREADTH = 32;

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
      const def = predicateBlocks[node.blockId];
      if (!def) throw new Error(`Unknown block "${node.blockId}"`);
      def.validate?.(node.value);
      return def.toPredicate(node.value);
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
    if (op === 'and' && n.op === 'and') out.push(...(n as any).args);
    else if (op === 'or' && n.op === 'or') out.push(...(n as any).args);
    else out.push(n);
  }
  return out;
}

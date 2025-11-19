export type NodeId = string;

export type UiLeaf = {
  kind: 'leaf';
  id: NodeId;
  blockId: string; // key into registry
  value: unknown; // block-specific value shape
};

export type UiGroupAndOr = {
  kind: 'group';
  id: NodeId;
  op: 'and' | 'or';
  children: UiNode[];
};

export type UiNot = {
  kind: 'not';
  id: NodeId;
  child: UiNode;
};

export type UiNode = UiLeaf | UiGroupAndOr | UiNot;

// ---- helpers ----
let _ctr = 0;
export const newId = () => `n${Date.now().toString(36)}_${(_ctr++).toString(36)}`;

export const newLeaf = (blockId: string, value: unknown): UiLeaf => ({
  kind: 'leaf',
  id: newId(),
  blockId,
  value,
});

export const newGroup = (op: 'and' | 'or', children: UiNode[] = []): UiGroupAndOr => ({
  kind: 'group',
  id: newId(),
  op,
  children,
});

export const newNot = (child: UiNode): UiNot => ({
  kind: 'not',
  id: newId(),
  child,
});

export const isGroup = (n: UiNode): n is UiGroupAndOr => n.kind === 'group';

export const ensureGroup = (n: UiNode): UiGroupAndOr => (isGroup(n) ? n : newGroup('and', [n]));

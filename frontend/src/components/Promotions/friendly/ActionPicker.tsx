import { ACTION_BLOCKS, type ActionBlock, type ActionNode } from './blocks';

export function ActionPicker(props: {
  action: { blockId: string; value: any };
  onChange: (a: { blockId: string; value: any }) => void;
}) {
  const { action, onChange } = props;

  const getBlock = (id: string): ActionBlock<any> | undefined => ACTION_BLOCKS.find((b) => b.id === id);

  const block = getBlock(action.blockId)!;
  const BlockUI = block.Component;

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <select
        value={action.blockId}
        onChange={(e) => {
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

      <BlockUI value={action.value} onChange={(v) => onChange({ ...action, value: v })} />
    </div>
  );
}

export function toActionDsl(a: { blockId: string; value: any }): ActionNode {
  const block = ACTION_BLOCKS.find((b) => b.id === a.blockId)!;
  return block.toDsl(a.value);
}

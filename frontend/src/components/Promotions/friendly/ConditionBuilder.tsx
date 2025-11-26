import AddIcon from '@mui/icons-material/Add';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteIcon from '@mui/icons-material/Delete';
import NotInterestedIcon from '@mui/icons-material/NotInterested';
import {
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import * as React from 'react';

import { ensureGroup, newGroup, newId, newLeaf, newNot } from './blocks/ui-tree';
import type { UiGroupAndOr, UiLeaf, UiNode, UiNot } from './blocks/ui-tree';
import { allBlockOptions, predicateBlocks } from './blocks/when-blocks';
import type { PredicateBlockId, PredicateBlockValue } from './blocks/when-types';

// ---- Props (group root) ----
type Props = {
  root: UiGroupAndOr;
  onChange: (next: UiGroupAndOr) => void;
  maxDepth?: number;
};

export default function ConditionBuilder({ root, onChange, maxDepth = 6 }: Props) {
  return (
    <NodeEditor node={root} depth={0} maxDepth={maxDepth} onChange={(next: UiNode) => onChange(ensureGroup(next))} />
  );
}

// ---------------- Recursive editor ----------------

type NodeEditorProps = {
  node: UiNode;
  depth: number;
  maxDepth: number;
  onChange: (n: UiNode) => void;
};

function NodeEditor({ node, depth, maxDepth, onChange }: NodeEditorProps) {
  switch (node.kind) {
    case 'leaf':
      return <LeafEditor node={node} onChange={onChange} />;
    case 'group':
      return <GroupEditor node={node} depth={depth} maxDepth={maxDepth} onChange={onChange} />;
    case 'not':
      return <NotEditor node={node} depth={depth} maxDepth={maxDepth} onChange={onChange} />;
  }
}

// ---------------- Leaf editor ----------------

function LeafEditor({ node, onChange }: { node: UiLeaf; onChange: (n: UiNode) => void }) {
  const [blockId, setBlockId] = React.useState<PredicateBlockId>(node.blockId as PredicateBlockId);

  React.useEffect(() => {
    if (blockId !== node.blockId) {
      const def = predicateBlocks[blockId];
      onChange({ ...node, blockId, value: def.defaultValue });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blockId]);

  const value = node.value as PredicateBlockValue<PredicateBlockId>;

  return (
    <Paper variant="outlined" sx={{ p: 1.5, mb: 1, borderLeft: '3px solid', borderLeftColor: 'divider' }}>
      <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', rowGap: 1 }}>
          <FormControl size="small" sx={{ minWidth: 260 }}>
            <InputLabel>Condition</InputLabel>
            <Select label="Condition" value={blockId} onChange={(e) => setBlockId(e.target.value as PredicateBlockId)}>
              {allBlockOptions.map((opt) => (
                <MenuItem key={opt.id} value={opt.id}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {blockId === 'subtotal_ge' &&
            (() => {
              const v = value as PredicateBlockValue<'subtotal_ge'>;
              return (
                <TextField
                  size="small"
                  label="Cents"
                  type="number"
                  value={v?.amount ?? 0}
                  onChange={(e) => onChange({ ...node, value: { amount: Number(e.target.value || 0) } })}
                />
              );
            })()}

          {blockId === 'categories_contains' &&
            (() => {
              const v = value as PredicateBlockValue<'categories_contains'>;
              return (
                <TextField
                  size="small"
                  label="Category (id or name)"
                  value={v?.category ?? ''}
                  onChange={(e) => onChange({ ...node, value: { category: e.target.value } })}
                />
              );
            })()}

          {blockId === 'segment_in' &&
            (() => {
              const v = value as PredicateBlockValue<'segment_in'>;
              return (
                <TextField
                  size="small"
                  label="Segments (csv)"
                  value={v?.segmentsCsv ?? ''}
                  onChange={(e) => onChange({ ...node, value: { segmentsCsv: e.target.value } })}
                  sx={{ minWidth: 260 }}
                />
              );
            })()}

          {blockId === 'date_between' &&
            (() => {
              const v = value as PredicateBlockValue<'date_between'>;
              return (
                <Stack direction="row" spacing={1}>
                  <TextField
                    size="small"
                    label="Start (yyyy-MM-dd)"
                    value={v.startIso ?? ''}
                    onChange={(e) => onChange({ ...node, value: { ...v, startIso: e.target.value } })}
                  />
                  <TextField
                    size="small"
                    label="End (yyyy-MM-dd)"
                    value={v.endIso ?? ''}
                    onChange={(e) => onChange({ ...node, value: { ...v, endIso: e.target.value } })}
                  />
                </Stack>
              );
            })()}
          {blockId === 'time_of_day_between' &&
            (() => {
              const v = value as PredicateBlockValue<'time_of_day_between'>;
              return (
                <Stack direction="row" spacing={1}>
                  <TextField
                    size="small"
                    label="Start (HH:mm)"
                    value={v?.startHHmm ?? ''}
                    onChange={(e) =>
                      onChange({
                        ...node,
                        value: { ...v, startHHmm: e.target.value },
                      })
                    }
                  />
                  <TextField
                    size="small"
                    label="End (HH:mm)"
                    value={v?.endHHmm ?? ''}
                    onChange={(e) =>
                      onChange({
                        ...node,
                        value: { ...v, endHHmm: e.target.value },
                      })
                    }
                  />
                </Stack>
              );
            })()}

          {blockId === 'item_in_category' &&
            (() => {
              const v = value as PredicateBlockValue<'item_in_category'>;
              return (
                <Stack direction="row" spacing={1} alignItems="center">
                  <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={v?.by ?? 'id'}
                    onChange={(_, v) => v && onChange({ ...node, value: { by: v, id: 1, name: '' } })}
                  >
                    <ToggleButton value="id">by id</ToggleButton>
                    <ToggleButton value="name">by name</ToggleButton>
                  </ToggleButtonGroup>
                  {v?.by === 'name' ? (
                    <TextField
                      size="small"
                      label="Name"
                      value={v?.name ?? ''}
                      onChange={(e) => onChange({ ...node, value: { ...v, name: e.target.value } })}
                    />
                  ) : (
                    <TextField
                      size="small"
                      label="Id"
                      type="number"
                      value={v?.id ?? 1}
                      onChange={(e) => onChange({ ...node, value: { ...v, id: Number(e.target.value || 0) } })}
                    />
                  )}
                </Stack>
              );
            })()}

          {blockId === 'item_count_in_category_at_least' && (
            <Stack direction="row" spacing={1} alignItems="center">
              {(() => {
                const v = value as PredicateBlockValue<'item_count_in_category_at_least'>;
                return (
                  <>
                    <ToggleButtonGroup
                      size="small"
                      exclusive
                      value={v.by ?? 'id'}
                      onChange={(_, by) => by && onChange({ ...node, value: { by, id: 1, name: '', minLines: 1 } })}
                    >
                      <ToggleButton value="id">by id</ToggleButton>
                      <ToggleButton value="name">by name</ToggleButton>
                    </ToggleButtonGroup>
                    {v.by === 'name' ? (
                      <TextField
                        size="small"
                        label="Name"
                        value={v.name ?? ''}
                        onChange={(e) => onChange({ ...node, value: { ...v, name: e.target.value } })}
                      />
                    ) : (
                      <TextField
                        size="small"
                        label="Id"
                        type="number"
                        value={v.id ?? 1}
                        onChange={(e) => onChange({ ...node, value: { ...v, id: Number(e.target.value || 0) } })}
                      />
                    )}
                    <TextField
                      size="small"
                      label="Min lines"
                      type="number"
                      value={v.minLines ?? 1}
                      onChange={(e) => onChange({ ...node, value: { ...v, minLines: Number(e.target.value || 0) } })}
                    />
                  </>
                );
              })()}
            </Stack>
          )}

          {blockId === 'item_units_in_category_at_least' && (
            <Stack direction="row" spacing={1} alignItems="center">
              {(() => {
                const v = value as PredicateBlockValue<'item_units_in_category_at_least'>;
                return (
                  <>
                    <ToggleButtonGroup
                      size="small"
                      exclusive
                      value={v.by ?? 'id'}
                      onChange={(_, by) => by && onChange({ ...node, value: { by, id: 1, name: '', minUnits: 1 } })}
                    >
                      <ToggleButton value="id">by id</ToggleButton>
                      <ToggleButton value="name">by name</ToggleButton>
                    </ToggleButtonGroup>
                    {v.by === 'name' ? (
                      <TextField
                        size="small"
                        label="Name"
                        value={v.name ?? ''}
                        onChange={(e) => onChange({ ...node, value: { ...v, name: e.target.value } })}
                      />
                    ) : (
                      <TextField
                        size="small"
                        label="Id"
                        type="number"
                        value={v.id ?? 1}
                        onChange={(e) => onChange({ ...node, value: { ...v, id: Number(e.target.value || 0) } })}
                      />
                    )}
                    <TextField
                      size="small"
                      label="Min units"
                      type="number"
                      value={v.minUnits ?? 1}
                      onChange={(e) => onChange({ ...node, value: { ...v, minUnits: Number(e.target.value || 0) } })}
                    />
                  </>
                );
              })()}
            </Stack>
          )}

          {blockId === 'day_of_week_in' && (
            <FormControl size="small" sx={{ minWidth: 220 }}>
              {(() => {
                const v = value as PredicateBlockValue<'day_of_week_in'>;
                return (
                  <>
                    <InputLabel id={`dow-${node.id}`}>Days (1..7)</InputLabel>
                    <Select
                      labelId={`dow-${node.id}`}
                      multiple
                      value={(v.days1to7 ?? []) as number[]}
                      onChange={(e) => onChange({ ...node, value: { days1to7: e.target.value as number[] } })}
                      label="Days (1..7)"
                      renderValue={(sel) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {(sel as number[]).map((d) => (
                            <Chip key={d} label={d} />
                          ))}
                        </Box>
                      )}
                    >
                      {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                        <MenuItem key={d} value={d}>
                          {d}
                        </MenuItem>
                      ))}
                    </Select>
                  </>
                );
              })()}
            </FormControl>
          )}
        </Stack>

        <Stack direction="row" spacing={0.5}>
          <IconButton size="small" onClick={() => onChange({ ...node, id: newId() })} title="Duplicate (local id)">
            <ContentCopyIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => onChange(newGroup('and', [node]))} title="Wrap in group (AND)">
            <AddIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>
    </Paper>
  );
}

// ---------------- Group editor ----------------

function GroupEditor({
  node,
  depth,
  maxDepth,
  onChange,
}: {
  node: UiGroupAndOr;
  depth: number;
  maxDepth: number;
  onChange: (n: UiNode) => void;
}) {
  const canAdd = depth < maxDepth;

  const replaceChild = (i: number, n: UiNode) => {
    const next = [...node.children];
    next[i] = n;
    onChange({ ...node, children: next });
  };

  const removeChild = (i: number) => {
    const next = node.children.filter((_, idx) => idx !== i);
    onChange({ ...node, children: next });
  };

  const addLeaf = () => onChange({ ...node, children: [...node.children, newLeaf('subtotal_ge', { amount: 1000 })] });
  const addGroup = () => onChange({ ...node, children: [...node.children, newGroup('and', [])] });

  const toggleOp = (_: React.MouseEvent<HTMLElement>, next: 'and' | 'or' | null) => {
    if (!next) return;
    onChange({ ...node, op: next });
  };

  return (
    <Paper variant="outlined" sx={{ p: 1.25, mb: 1.25, borderLeft: '4px solid', borderLeftColor: 'primary.main' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="subtitle2">Group</Typography>
          <ToggleButtonGroup size="small" exclusive value={node.op} onChange={toggleOp}>
            <ToggleButton value="and">AND</ToggleButton>
            <ToggleButton value="or">OR</ToggleButton>
          </ToggleButtonGroup>
          <Typography variant="caption" color="text.secondary">
            depth {depth}
          </Typography>
        </Stack>

        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => onChange(newNot(node))} title="Wrap in NOT">
            <NotInterestedIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>

      <Box sx={{ pl: 1 }}>
        {node.children.map((child, i) => (
          <Box key={child.id} sx={{ position: 'relative' }}>
            <NodeEditor node={child} depth={depth + 1} maxDepth={maxDepth} onChange={(n) => replaceChild(i, n)} />
            <Box sx={{ position: 'absolute', right: 4, top: 4 }}>
              <IconButton data-testid={`remove-child-${i}`} size="small" onClick={() => removeChild(i)} title="Remove">
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>
        ))}

        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          <Button size="small" startIcon={<AddIcon />} onClick={addLeaf} disabled={!canAdd}>
            Add condition
          </Button>
          <Button size="small" startIcon={<AddIcon />} onClick={addGroup} disabled={!canAdd}>
            Add group
          </Button>
          {!canAdd && (
            <Typography variant="caption" color="error" sx={{ alignSelf: 'center' }}>
              Max depth reached
            </Typography>
          )}
        </Stack>
      </Box>
    </Paper>
  );
}

// ---------------- NOT editor ----------------

function NotEditor({
  node,
  depth,
  maxDepth,
  onChange,
}: {
  node: UiNot;
  depth: number;
  maxDepth: number;
  onChange: (n: UiNode) => void;
}) {
  return (
    <Paper variant="outlined" sx={{ p: 1.25, mb: 1.25, borderLeft: '4px solid', borderLeftColor: 'error.main' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="subtitle2">NOT</Typography>
          <Typography variant="caption" color="text.secondary">
            depth {depth}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => onChange(node.child)} title="Unwrap NOT">
            <NotInterestedIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>

      <Box sx={{ pl: 1 }}>
        <NodeEditor
          node={node.child}
          depth={depth + 1}
          maxDepth={maxDepth}
          onChange={(n) => onChange({ ...node, child: n })}
        />
      </Box>
    </Paper>
  );
}

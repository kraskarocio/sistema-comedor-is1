import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import * as React from 'react';

import type { CombiningMode, PromotionUpsertDTO } from '@/models/Promotion';

import { ActionPicker } from './ActionPicker';
import { ConditionBuilder } from './ConditionBuilder';
// blocks exports the node types
import type { ActionNode, WhenNode } from './blocks';
import { type Row, rowsToWhenDsl } from './rowsToWhenDsl';
import { toActionDsl } from './toActionsDsl';

type ActionSelection = { blockId: string; value: unknown };

type Props = {
  open: boolean;
  initial: PromotionUpsertDTO;
  onClose: () => void;
  onSaved: (dto: PromotionUpsertDTO) => Promise<void> | void;
};

const emptyConditions: Row[] = [{ blockId: 'subtotal_ge', value: { amount: 1000 } }];
const emptyAction: ActionSelection = {
  blockId: 'percent_off',
  value: { percent: 10, scopeCategory: null, capCents: null },
};

export default function PromotionDialogFriendly({ open, initial, onClose, onSaved }: Props) {
  const [name, setName] = React.useState(initial.name || '');
  const [priority, setPriority] = React.useState(initial.priority ?? 100);
  const [active, setActive] = React.useState(initial.active ?? true);
  const [combiningMode, setCombiningMode] = React.useState<CombiningMode>(initial.combiningMode ?? 'STACKABLE');
  const [startAt, setStartAt] = React.useState<string | null>(initial.startAt ?? null);
  const [endAt, setEndAt] = React.useState<string | null>(initial.endAt ?? null);

  // Friendly editors (typed)
  const [rows, setRows] = React.useState<Row[]>(emptyConditions);
  const [action, setAction] = React.useState<ActionSelection>(emptyAction);

  const [saving, setSaving] = React.useState(false);
  const canSave = name.trim().length > 0 && !saving;

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} maxWidth="md" fullWidth>
      <DialogTitle>{initial.name ? 'Edit promotion (Friendly)' : 'New promotion (Friendly)'}</DialogTitle>
      <DialogContent dividers sx={{ pt: 2 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField label="Name" fullWidth value={name} onChange={(e) => setName(e.target.value)} />
          </Grid>

          <Grid size={{ xs: 6, md: 3 }}>
            <TextField
              label="Priority"
              type="number"
              fullWidth
              value={priority}
              onChange={(e) => setPriority(parseInt(e.target.value || '0', 10))}
            />
          </Grid>

          <Grid size={{ xs: 6, md: 3 }}>
            <FormControlLabel
              control={<Switch checked={active} onChange={(e) => setActive(e.target.checked)} />}
              label="Active"
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <div style={{ display: 'grid', gap: 8 }}>
              <label style={{ fontSize: 12, color: '#666' }}>Combining mode</label>
              <ToggleButtonGroup
                exclusive
                value={combiningMode}
                onChange={(_, val: CombiningMode | null) => {
                  if (val) setCombiningMode(val);
                }}
                size="small"
              >
                <ToggleButton value="EXCLUSIVE">Exclusive</ToggleButton>
                <ToggleButton value="NORMAL">Normal</ToggleButton>
                <ToggleButton value="STACKABLE">Stackable</ToggleButton>
              </ToggleButtonGroup>
            </div>
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              label="Start At (ISO)"
              placeholder="2025-02-01T00:00:00Z"
              fullWidth
              value={startAt ?? ''}
              onChange={(e) => setStartAt(e.target.value || null)}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              label="End At (ISO)"
              placeholder="2025-03-01T00:00:00Z"
              fullWidth
              value={endAt ?? ''}
              onChange={(e) => setEndAt(e.target.value || null)}
            />
          </Grid>

          {/* Conditions */}
          <Grid size={{ xs: 12 }}>
            <h3 style={{ margin: '16px 0 8px' }}>Conditions (AND)</h3>
            <ConditionBuilder rows={rows} onChange={setRows} />
          </Grid>

          {/* Action */}
          <Grid size={{ xs: 12 }}>
            <h3 style={{ margin: '16px 0 8px' }}>Action</h3>
            <ActionPicker action={action} onChange={setAction} />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={async () => {
            const when: WhenNode = rowsToWhenDsl(rows);
            const actionNode: ActionNode = toActionDsl(action);

            const dto: PromotionUpsertDTO = {
              name,
              priority,
              active,
              combiningMode,
              startAt,
              endAt,
              when,
              action: actionNode,
            };

            setSaving(true);
            try {
              await onSaved(dto);
            } finally {
              setSaving(false);
            }
          }}
          disabled={!canSave}
        >
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

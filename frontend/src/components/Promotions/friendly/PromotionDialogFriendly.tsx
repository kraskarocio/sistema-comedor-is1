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

import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import type { CombiningMode, PromotionUpsertDTO } from '@/models/Promotion';
import type { ActionNode, WhenNode } from '@/models/promotion-dsl';

import { ActionPicker } from './ActionPicker';
import ConditionBuilder from './ConditionBuilder';
import type { UiGroupAndOr } from './blocks/ui-tree';
import { buildWhenDsl } from './builders/when-builder';
import { fromActionDsl, toActionDsl } from './mappers/action-mapper';
import { fromWhenDslSafe } from './mappers/when-mapper';
import { defaultActionSelection, defaultWhenUiRoot } from './ui/defaults';
import type { ActionSelection } from './ui/types';

type Props = {
  open: boolean;
  initial: PromotionUpsertDTO;
  onClose: () => void;
  onSaved: (dto: PromotionUpsertDTO) => Promise<void> | void;
};

export default function PromotionDialogFriendly({ open, initial, onClose, onSaved }: Props) {
  // --- main fields
  const [name, setName] = React.useState(initial.name || '');
  const [priority, setPriority] = React.useState(initial.priority ?? 100);
  const [active, setActive] = React.useState(initial.active ?? true);
  const [combiningMode, setCombiningMode] = React.useState<CombiningMode>(initial.combiningMode ?? 'STACKABLE');
  const [startAt, setStartAt] = React.useState<string | null>(initial.startAt ?? null);
  const [endAt, setEndAt] = React.useState<string | null>(initial.endAt ?? null);
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();

  // WHEN (group root)
  const [uiRoot, setUiRoot] = React.useState<UiGroupAndOr>(() =>
    initial.when ? fromWhenDslSafe(initial.when as WhenNode) : defaultWhenUiRoot(),
  );

  // ACTION
  const [action, setAction] = React.useState<ActionSelection>(
    initial.action ? fromActionDsl(initial.action as ActionNode) : defaultActionSelection(),
  );

  // re-hydrate editor when "initial" changes (e.g., switching items quickly)
  React.useEffect(() => {
    setName(initial.name || '');
    setPriority(initial.priority ?? 100);
    setActive(initial.active ?? true);
    setCombiningMode(initial.combiningMode ?? 'STACKABLE');
    setStartAt(initial.startAt ?? null);
    setEndAt(initial.endAt ?? null);
    setUiRoot(initial.when ? fromWhenDslSafe(initial.when as WhenNode) : defaultWhenUiRoot());
    setAction(initial.action ? fromActionDsl(initial.action as ActionNode) : defaultActionSelection());
  }, [initial]);

  const [saving, setSaving] = React.useState(false);
  const canSave = name.trim().length > 0 && !saving;

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} maxWidth="md" fullWidth>
      <DialogTitle>{initial.name ? 'Edit promotion' : 'New promotion'}</DialogTitle>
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

          {/* Conditions (tree) */}
          <Grid size={{ xs: 12 }}>
            <h3 style={{ margin: '16px 0 8px' }}>Conditions</h3>
            <ConditionBuilder root={uiRoot} onChange={setUiRoot} />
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
            setSaving(true);
            try {
              const when: WhenNode = buildWhenDsl(uiRoot);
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

              await onSaved(dto);
            } catch (e) {
              const msg = e instanceof Error ? e.message : 'Could not build promotion payload.';
              showSnackbar(msg, 'error');
            } finally {
              setSaving(false);
            }
          }}
          disabled={!canSave}
        >
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </Dialog>
  );
}

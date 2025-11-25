import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import * as React from 'react';

import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { JsonField } from '@/components/Promotions/JsonField';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import type { PromotionUpsertDTO } from '@/models/Promotion';
import type { ActionNode, WhenNode } from '@/models/promotion-dsl';

import { parseProblemFromHttpError, problemSummary } from './problem-details';
import { errorToString } from './utils';
import { promotionUpsertSchema } from './validation/promotion-upsert-zod';
import { actionSchema, whenSchema } from './validation/promotion-zod';

type Props = {
  open: boolean;
  initial: PromotionUpsertDTO;
  onClose: () => void;
  onSaved: (dto: PromotionUpsertDTO) => void | Promise<void>;
};

export default function PromotionDialogJson({ open, initial, onClose, onSaved }: Props) {
  const [dto, setDto] = React.useState<PromotionUpsertDTO>(initial);
  const [startAtDayjs, setStartAtDayjs] = React.useState<dayjs.Dayjs | null>(
    initial.startAt ? dayjs(initial.startAt) : null,
  );
  const [endAtDayjs, setEndAtDayjs] = React.useState<dayjs.Dayjs | null>(
    initial.endAt ? dayjs(initial.endAt) : null,
  );

  // field-level validity
  const [whenValid, setWhenValid] = React.useState(true);
  const [actionValid, setActionValid] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();
  React.useEffect(() => {
    if (!whenValid) showSnackbar('WHEN JSON is invalid. Fix the errors before saving.', 'error');
  }, [whenValid, showSnackbar]);

  React.useEffect(() => {
    if (!actionValid) showSnackbar('ACTION JSON is invalid. Fix the errors before saving.', 'error');
  }, [actionValid, showSnackbar]);

  React.useEffect(() => {
    setDto(initial);
    setStartAtDayjs(initial.startAt ? dayjs(initial.startAt) : null);
    setEndAtDayjs(initial.endAt ? dayjs(initial.endAt) : null);
  }, [initial]);

  const canSave = !saving && !!dto.name?.trim() && whenValid && actionValid && dto.when != null && dto.action != null;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog open={open} onClose={saving ? undefined : onClose} maxWidth="md" fullWidth>
        <DialogTitle>{initial.name ? 'Edit promotion (JSON)' : 'New promotion (JSON)'}</DialogTitle>
        <DialogContent dividers sx={{ pt: 2 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              label="Name"
              fullWidth
              value={dto.name}
              onChange={(e) => setDto({ ...dto, name: e.target.value })}
            />
          </Grid>

          <Grid size={{ xs: 6, md: 3 }}>
            <TextField
              label="Priority"
              type="number"
              fullWidth
              value={dto.priority}
              onChange={(e) => setDto({ ...dto, priority: parseInt(e.target.value || '0', 10) })}
            />
          </Grid>

          <Grid size={{ xs: 6, md: 3 }}>
            <FormControlLabel
              control={<Switch checked={dto.active} onChange={(e) => setDto({ ...dto, active: e.target.checked })} />}
              label="Active"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Image URL"
              placeholder="https://…"
              fullWidth
              value={dto.urlImage ?? ''}
              onChange={(e) => setDto({ ...dto, urlImage: e.target.value })}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <div style={{ display: 'grid', gap: 8 }}>
              <span style={{ fontSize: 12, color: '#666' }}>Combining mode</span>
              <ToggleButtonGroup
                exclusive
                value={dto.combiningMode}
                onChange={(_, val: 'EXCLUSIVE' | 'NORMAL' | 'STACKABLE' | null) => {
                  if (val) setDto({ ...dto, combiningMode: val });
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
            <DateTimePicker
              label="Start At"
              value={startAtDayjs}
              onChange={(newValue) => {
                setStartAtDayjs(newValue);
                setDto({ ...dto, startAt: newValue ? newValue.toISOString() : undefined });
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <DateTimePicker
              label="End At"
              value={endAtDayjs}
              onChange={(newValue) => {
                setEndAtDayjs(newValue);
                setDto({ ...dto, endAt: newValue ? newValue.toISOString() : undefined });
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <JsonField<WhenNode>
              label="When (Expr DSL)"
              value={dto.when as WhenNode}
              schema={whenSchema}
              onChange={(j: WhenNode | null, valid) => {
                setWhenValid(valid);
                if (j) setDto((prev) => ({ ...prev, when: j }));
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <JsonField<ActionNode>
              label="Action (Action DSL)"
              value={dto.action as ActionNode}
              schema={actionSchema}
              onChange={(j: ActionNode | null, valid) => {
                setActionValid(valid);
                if (j) setDto((prev) => ({ ...prev, action: j }));
              }}
            />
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
            if (!canSave) {
              showSnackbar('Please fix validation errors before saving.', 'error');
              return;
            }
            setSaving(true);
            try {
              const payload: PromotionUpsertDTO = {
                ...dto,
                when: dto.when as WhenNode,
                action: dto.action as ActionNode,
                urlImage: dto.urlImage?.trim() ? dto.urlImage.trim() : null,
              };
              const parsed = promotionUpsertSchema.safeParse(payload);
              if (!parsed.success) {
                showSnackbar(parsed.error.issues[0]?.message ?? 'Please fix validation errors before saving.', 'error');
                return;
              }
              await onSaved(payload);
            } catch (e) {
              const p = parseProblemFromHttpError(e);
              if (p) {
                showSnackbar(problemSummary(p), 'error');
              } else {
                showSnackbar(errorToString(e), 'error');
              }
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
    </LocalizationProvider>
  );
}

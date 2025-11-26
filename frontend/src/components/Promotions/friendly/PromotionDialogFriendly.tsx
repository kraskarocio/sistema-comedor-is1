import {
  Box,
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
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import * as React from 'react';
import { z } from 'zod';

import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { PromotionImageField } from '@/components/PromotionImageField/PromotionImageField';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import type { CombiningMode, PromotionUpsertDTO } from '@/models/Promotion';
import type { ActionNode, WhenNode } from '@/models/promotion-dsl';

import { parseProblemFromHttpError, problemSummary, problemToMaps, sectionFlags } from '../problem-details';
import { promotionUpsertSchema } from '../validation/promotion-upsert-zod';
import { ActionPicker } from './ActionPicker';
import ConditionBuilder from './ConditionBuilder';
import type { UiGroupAndOr } from './blocks/ui-tree';
import { buildWhenDsl } from './builders/when-builder';
import { fromActionDsl, toActionDsl } from './mappers/action-mapper';
import { fromWhenDslSafe } from './mappers/when-mapper';
import { defaultActionSelection, defaultWhenUiRoot } from './ui/defaults';
import type { ActionSelection } from './ui/types';

type FieldErrors = Partial<Record<'name' | 'priority' | 'startAt' | 'endAt' | 'urlImage', string>>;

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
  const [urlImage, setUrlImage] = React.useState<string>(initial.urlImage ?? '');
  const [startAt, setStartAt] = React.useState<dayjs.Dayjs | null>(
    initial.startAt ? dayjs(initial.startAt) : null,
  );
  const [endAt, setEndAt] = React.useState<dayjs.Dayjs | null>(
    initial.endAt ? dayjs(initial.endAt) : null,
  );
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();

  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
  const [whenHasErrors, setWhenHasErrors] = React.useState(false);
  const [actionHasErrors, setActionHasErrors] = React.useState(false);

  function applyServerProblemFromError(e: unknown) {
    const p = parseProblemFromHttpError(e);
    if (!p) return false;

    const { field, global } = problemToMaps(p);
    const firstFieldMsg = Object.values(field)[0];
    const { when: whenErr, action: actionErr } = sectionFlags(field);

    // Map only the fields that render as TextField helpers; others are section flags
    setFieldErrors((prev) => ({
      ...prev,
      ...(field.name ? { name: field.name } : {}),
      ...(field.priority ? { priority: field.priority } : {}),
      ...(field.startAt ? { startAt: field.startAt } : {}),
      ...(field.endAt ? { endAt: field.endAt } : {}),
      ...(field.urlImage ? { urlImage: field.urlImage } : {}),
    }));
    setWhenHasErrors(whenErr);
    setActionHasErrors(actionErr);

    const extra = firstFieldMsg ?? global[0] ?? '';
    showSnackbar(extra ? `${problemSummary(p)} — ${extra}` : problemSummary(p), 'error');
    return true;
  }

  const resetValidation = () => {
    setFieldErrors({});
    setWhenHasErrors(false);
    setActionHasErrors(false);
  };

  const applyZodErrors = (err: z.ZodError) => {
    const next: FieldErrors = {};
    let wErr = false;
    let aErr = false;

    err.issues.forEach((issue) => {
      const head = issue.path[0];
      if (head === 'name' || head === 'priority' || head === 'startAt' || head === 'endAt' || head === 'urlImage') {
        if (!next[head]) next[head] = issue.message;
      } else if (head === 'when') {
        wErr = true;
      } else if (head === 'action') {
        aErr = true;
      }
    });

    setFieldErrors(next);
    setWhenHasErrors(wErr);
    setActionHasErrors(aErr);

    const summary = [
      'Please fix the highlighted fields.',
      wErr ? 'Check “Conditions”.' : '',
      aErr ? 'Check “Action”.' : '',
    ]
      .filter(Boolean)
      .join(' ');
    showSnackbar(summary, 'error');
  };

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
    setUrlImage(initial.urlImage ?? '');
    setStartAt(initial.startAt ? dayjs(initial.startAt) : null);
    setEndAt(initial.endAt ? dayjs(initial.endAt) : null);
    setUiRoot(initial.when ? fromWhenDslSafe(initial.when as WhenNode) : defaultWhenUiRoot());
    setAction(initial.action ? fromActionDsl(initial.action as ActionNode) : defaultActionSelection());
  }, [initial]);

  const [saving, setSaving] = React.useState(false);
  const canSave = name.trim().length > 0 && !saving;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog open={open} onClose={saving ? undefined : onClose} maxWidth="md" fullWidth>
        <DialogTitle>{initial.name ? 'Edit promotion' : 'New promotion'}</DialogTitle>
        <DialogContent dividers sx={{ pt: 2 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              label="Name"
              fullWidth
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name)
                  setFieldErrors((s) => {
                    if (!s.name) return s;
                    const rest = { ...s };
                    delete rest.name;
                    return rest;
                  });
              }}
              error={!!fieldErrors.name}
              helperText={fieldErrors.name}
            />
          </Grid>

          <Grid size={{ xs: 6, md: 3 }}>
            <TextField
              label="Priority"
              type="number"
              fullWidth
              value={priority}
              onChange={(e) => {
                setPriority(parseInt(e.target.value || '0', 10));
                if (fieldErrors.priority)
                  setFieldErrors((s) => {
                    if (!s.priority) return s;
                    const rest = { ...s };
                    delete rest.priority;
                    return rest;
                  });
              }}
              error={!!fieldErrors.priority}
              helperText={fieldErrors.priority}
            />
          </Grid>

          <Grid size={{ xs: 6, md: 3 }}>
            <FormControlLabel
              control={<Switch checked={active} onChange={(e) => setActive(e.target.checked)} />}
              label="Active"
            />
          </Grid>

          <Grid size={{ xs: 12, md: 12 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
              <PromotionImageField
                value={urlImage}
                onChange={setUrlImage}
                error={fieldErrors.urlImage}
                onErrorChange={(err) => {
                  if (err) {
                    setFieldErrors((s) => ({ ...s, urlImage: err }));
                  } else {
                    setFieldErrors((s) => {
                      const rest = { ...s };
                      delete rest.urlImage;
                      return rest;
                    });
                  }
                }}
              />
            </Box>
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
            <DateTimePicker
              label="Start At"
              value={startAt}
              onChange={(newValue: any) => {
                setStartAt(newValue);
                if (fieldErrors.startAt)
                  setFieldErrors((s) => {
                    if (!s.startAt) return s;
                    const rest = { ...s };
                    delete rest.startAt;
                    return rest;
                  });
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!fieldErrors.startAt,
                  helperText: fieldErrors.startAt,
                },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <DateTimePicker
              label="End At"
              value={endAt}
              onChange={(newValue: any) => {
                setEndAt(newValue);
                if (fieldErrors.endAt)
                  setFieldErrors((s) => {
                    if (!s.endAt) return s;
                    const rest = { ...s };
                    delete rest.endAt;
                    return rest;
                  });
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!fieldErrors.endAt,
                  helperText: fieldErrors.endAt,
                },
              }}
            />
          </Grid>

          {/* Conditions (tree) */}
          <Grid size={{ xs: 12 }}>
            <h3 style={{ margin: '16px 0 8px', color: whenHasErrors ? '#d32f2f' : undefined }}>
              Conditions {whenHasErrors ? '• has errors' : ''}
            </h3>
            <ConditionBuilder root={uiRoot} onChange={setUiRoot} />
          </Grid>

          {/* Action */}
          <Grid size={{ xs: 12 }}>
            <h3 style={{ margin: '16px 0 8px', color: actionHasErrors ? '#d32f2f' : undefined }}>
              Action {actionHasErrors ? '• has errors' : ''}
            </h3>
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
              resetValidation();

              // Build DSL from UI first (these can throw)
              const when: WhenNode = buildWhenDsl(uiRoot);
              const actionNode: ActionNode = toActionDsl(action);

              const dto: PromotionUpsertDTO = {
                name,
                priority,
                active,
                combiningMode,
                urlImage,
                startAt: startAt ? startAt.toISOString() : undefined,
                endAt: endAt ? endAt.toISOString() : undefined,
                when,
                action: actionNode,
              };

              // Validate entire payload with Zod
              const parsed = promotionUpsertSchema.safeParse(dto);
              if (!parsed.success) {
                applyZodErrors(parsed.error);
                return;
              }

              await onSaved(dto);
              showSnackbar('Promotion saved', 'success');
            } catch (e: unknown) {
              if (!applyServerProblemFromError(e)) {
                const msg = e instanceof Error ? e.message : 'Could not build promotion payload.';
                showSnackbar(msg, 'error');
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

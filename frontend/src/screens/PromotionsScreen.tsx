import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import * as React from 'react';

// import PromotionDialog from '@/components/Promotions/PromotionDialog';
// kept-as-is dialog
import { PromotionsTable } from '@/components/Promotions/PromotionTable';
import PromotionDialogFriendly from '@/components/Promotions/friendly/PromotionDialogFriendly';
import { errorToString, viewToUpsert } from '@/components/Promotions/utils';
import type { PromotionUpsertDTO, PromotionView } from '@/models/Promotion';
import {
  useCreatePromotionMutation,
  useDeletePromotionMutation,
  usePromotionsListQuery,
  useUpdatePromotionMutation,
} from '@/services/usePromotionsQueries';

type DialogState = { open: false } | { open: true; editingId?: number; initial: PromotionUpsertDTO };

const emptyPromotion = (): PromotionUpsertDTO => ({
  name: '',
  priority: 100,
  active: true,
  combiningMode: 'STACKABLE',
  startAt: null,
  endAt: null,
  when: { op: 'ge', path: 'cart.subtotal', value: 1000 },
  action: { op: 'percentOff', percent: 10, scopeCategory: null, capCents: null },
});

export default function PromotionsScreen() {
  const { data: items = [], isLoading, isError, error, refetch } = usePromotionsListQuery();
  const createMutation = useCreatePromotionMutation();
  const updateMutation = useUpdatePromotionMutation();
  const deleteMutation = useDeletePromotionMutation();

  const [dlg, setDlg] = React.useState<DialogState>({ open: false });
  const [snack, setSnack] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<number | null>(null);
  const [localError, setLocalError] = React.useState<string | null>(null);

  const openCreate = () => setDlg({ open: true, initial: emptyPromotion() });
  const openEdit = (p: PromotionView) =>
    setDlg({
      open: true,
      editingId: p.id,
      initial: viewToUpsert(p),
    });

  const onDelete = async (p: PromotionView) => {
    try {
      setBusyId(p.id);
      await deleteMutation.mutateAsync(p.id);
      setSnack('Promotion deleted');
    } catch (e) {
      setLocalError(errorToString(e));
    } finally {
      setBusyId(null);
    }
  };

  const queryErrorText = isError ? errorToString(error) : null;

  return (
    <Box sx={{ p: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="h5" fontWeight={700}>
          Promotions
        </Typography>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh">
            <span>
              <IconButton onClick={() => refetch()} disabled={isLoading}>
                <RefreshIcon />
              </IconButton>
            </span>
          </Tooltip>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            New promotion
          </Button>
        </Stack>
      </Stack>

      <Card variant="outlined">
        <CardContent sx={{ p: 0 }}>
          {isLoading ? (
            <Stack alignItems="center" justifyContent="center" sx={{ py: 6 }}>
              <CircularProgress />
            </Stack>
          ) : (
            <PromotionsTable
              items={items}
              onEdit={openEdit}
              onDelete={onDelete}
              deletePending={deleteMutation.isPending}
              busyId={busyId}
            />
          )}
        </CardContent>
      </Card>

      {dlg.open && (
        <PromotionDialogFriendly
          open
          initial={dlg.initial}
          onClose={() => setDlg({ open: false })}
          onSaved={async (dto) => {
            try {
              if (dlg.editingId != null) {
                await updateMutation.mutateAsync({ id: dlg.editingId, dto });
                setSnack('Promotion updated');
              } else {
                await createMutation.mutateAsync(dto);
                setSnack('Promotion created');
              }
              setDlg({ open: false });
            } catch (e) {
              setLocalError(errorToString(e));
            }
          }}
        />
      )}

      <Snackbar open={!!snack} autoHideDuration={2500} onClose={() => setSnack(null)} message={snack ?? ''} />
      <Snackbar
        open={!!(localError || queryErrorText)}
        autoHideDuration={4000}
        onClose={() => setLocalError(null)}
        message={localError ?? queryErrorText ?? ''}
      />
    </Box>
  );
}

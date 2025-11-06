// src/screens/PromotionsScreen.tsx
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

import { PromotionsTable } from '@/components/Promotions/PromotionTable';
import { errorToString } from '@/components/Promotions/utils';
import type { PromotionView } from '@/models/Promotion';
import { useDeletePromotionMutation, usePromotionsListQuery } from '@/services/usePromotionsQueries';

type Props = {
  onClickNew: () => void;
  onClickNewJson: () => void;
  onClickEdit: (id: number) => void;
  onClickEditJson: (id: number) => void;
};

export default function PromotionsScreen({ onClickNew, onClickNewJson, onClickEdit, onClickEditJson }: Props) {
  const { data: items = [], isLoading, isError, error, refetch } = usePromotionsListQuery();
  const deleteMutation = useDeletePromotionMutation();

  const [snack, setSnack] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<number | null>(null);
  const [localError, setLocalError] = React.useState<string | null>(null);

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

          <Button variant="contained" startIcon={<AddIcon />} onClick={onClickNew}>
            New promotion
          </Button>
          <Button variant="outlined" onClick={onClickNewJson}>
            New (JSON)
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
              onEdit={(p) => onClickEdit(p.id)}
              onEditJson={(p) => onClickEditJson(p.id)}
              onDelete={onDelete}
              deletePending={deleteMutation.isPending}
              busyId={busyId}
            />
          )}
        </CardContent>
      </Card>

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

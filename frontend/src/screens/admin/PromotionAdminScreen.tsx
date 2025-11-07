import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import * as React from 'react';

import { PromotionsTable } from '@/components/Promotions/PromotionTable';
import { errorToString } from '@/components/Promotions/utils';
import { usePromotionsListQuery } from '@/services/usePromotionsQueries';

type Props = {
  onClickNew: () => void;
  onClickNewJson: () => void;
  onClickEdit: (id: number) => void;
  onClickEditJson: (id: number) => void;
  onDelete: (id: number) => Promise<void>;
  deletePending?: boolean;
};

export default function PromotionAdminScreen({
  onClickNew,
  onClickNewJson,
  onClickEdit,
  onClickEditJson,
  onDelete,
  deletePending = false,
}: Props) {
  const { data: items = [], isLoading, isError, error, refetch } = usePromotionsListQuery();

  const [busyId, setBusyId] = React.useState<number | null>(null);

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

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorToString(error)}
        </Alert>
      )}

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
              onDelete={async (p) => {
                setBusyId(p.id);
                try {
                  await onDelete(p.id);
                } finally {
                  setBusyId(null);
                }
              }}
              deletePending={deletePending}
              busyId={busyId}
            />
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

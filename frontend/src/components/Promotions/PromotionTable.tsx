import DataObjectIcon from '@mui/icons-material/DataObject';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { Box, Chip, IconButton, Stack, Tooltip, Typography } from '@mui/material';

import type { PromotionView } from '@/models/Promotion';

import { ConfirmIconButton } from './ConfirmIconButton';
import { formatDateTime } from '@/utils/formatter';

type Props = {
  items: PromotionView[];
  onEdit: (p: PromotionView) => void;
  onEditJson: (p: PromotionView) => void;
  onDelete: (p: PromotionView) => Promise<void> | void;
  deletePending?: boolean;
  busyId?: number | null;
};

export function PromotionsTable({ items, onEdit, onEditJson, onDelete, deletePending, busyId }: Props) {
  if (items.length === 0) {
    return <Box sx={{ p: 3, color: 'text.secondary' }}>No promotions yet.</Box>;
  }

  const modeChip = (m: PromotionView['combiningMode']) => {
    switch (m) {
      case 'EXCLUSIVE':
        return <Chip size="small" label="exclusive" color="error" variant="outlined" />;
      case 'STACKABLE':
        return <Chip size="small" label="stackable" color="primary" variant="outlined" />;
      default:
        return <Chip size="small" label="normal" variant="outlined" />;
    }
  };

  return (
    <Box sx={{ width: '100%', overflowX: 'auto' }}>
      <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
        <Box component="thead" sx={{ bgcolor: 'background.paper' }}>
          <Box
            component="tr"
            sx={{
              '& th': {
                textAlign: 'left',
                p: 1.5,
                borderBottom: 1,
                borderColor: 'divider',
                fontWeight: 600,
                fontSize: 14,
              },
            }}
          >
            <Box component="th">Name</Box>
            <Box component="th">Priority</Box>
            <Box component="th">Flags</Box>
            <Box component="th">Window</Box>
            <Box component="th" sx={{ width: 200, textAlign: 'right' }}>
              Actions
            </Box>
          </Box>
        </Box>

        <Box component="tbody">
          {items.map((p) => (
            <Box
              key={p.id}
              component="tr"
              sx={{ '& td': { p: 1.5, borderBottom: 1, borderColor: 'divider', verticalAlign: 'top' } }}
            >
              <Box component="td">
                <Stack spacing={0.5}>
                  <Typography fontWeight={600}>{p.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    #{p.id}
                  </Typography>
                </Stack>
              </Box>

              <Box component="td">{p.priority}</Box>

              <Box component="td">
                <Stack direction="row" spacing={1}>
                  <Chip
                    size="small"
                    label={p.active ? 'active' : 'inactive'}
                    color={p.active ? 'success' : 'default'}
                  />
                  {modeChip(p.combiningMode)}
                </Stack>
              </Box>

              <Box component="td">
                <Typography variant="body2">
                  {p.startAt ? formatDateTime(p.startAt) : '-'}{' '}
                  <span style={{ color: '#999' }}>→</span>{' '}
                  {p.endAt ? formatDateTime(p.endAt) : '-'}
                </Typography>
              </Box>

              <Box component="td" sx={{ textAlign: 'right' }}>
                <Tooltip title="Edit">
                  <span>
                    <IconButton onClick={() => onEdit(p)}>
                      <EditIcon />
                    </IconButton>
                  </span>
                </Tooltip>

                <Tooltip title="Edit (JSON)">
                  <span>
                    <IconButton onClick={() => onEditJson(p)}>
                      <DataObjectIcon />
                    </IconButton>
                  </span>
                </Tooltip>

                <ConfirmIconButton
                  title="Delete"
                  confirmText={`Delete promotion "${p.name}"?`}
                  onConfirm={() => onDelete(p)}
                  disabled={deletePending || busyId === p.id}
                >
                  <DeleteIcon />
                </ConfirmIconButton>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

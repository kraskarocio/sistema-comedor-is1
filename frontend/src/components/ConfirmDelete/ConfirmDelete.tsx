import { Box, Button, Stack, Typography } from '@mui/material';

import { EntityType } from '@/common/constants';

interface ConfirmDeleteProps {
  onClose: () => void;
  onConfirm: () => void;
  typeItem: EntityType;
}

export const ConfirmDelete = ({ onClose, typeItem }: ConfirmDeleteProps) => {
  const onConfirm = () => {};
  return (
    <Box
      sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        bgcolor: 'background.paper',
        boxShadow: 24,
        p: 4,
        borderRadius: 2,
        minWidth: 300,
      }}
    >
      <Typography variant="h6" component="h2" gutterBottom>
        Are you sure you want to delete this {typeItem}?
      </Typography>
      <Stack direction="row" spacing={2} justifyContent="flex-end">
        <Button variant="outlined" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="contained" color="error" onClick={onConfirm}>
          Confirm
        </Button>
      </Stack>
    </Box>
  );
};

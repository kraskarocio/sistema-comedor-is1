import { Button, Stack, Typography } from '@mui/material';

import { EntityType } from '@/common/constants';

import { BoxForModal } from './ConfirmDelete.styles';

interface ConfirmDeleteProps {
  onClose: () => void;
  onConfirm: () => void;
  typeItem: EntityType;
}

export const ConfirmDelete = ({ onClose, typeItem, onConfirm }: ConfirmDeleteProps) => {
  return (
    <BoxForModal>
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
    </BoxForModal>
  );
};

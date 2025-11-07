import { Button, Stack, Typography } from '@mui/material';

import { BoxForModal } from './ConfirmationMessage.styles.ts';

interface ConfirmDeleteProps {
  msg: string;
  onClose: () => void;
  onConfirm: () => void;
}

export const ConfirmationMessage = ({ msg, onClose, onConfirm }: ConfirmDeleteProps) => {
  return (
    <BoxForModal>
      <Typography variant="h6" component="h2" gutterBottom>
        {msg}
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

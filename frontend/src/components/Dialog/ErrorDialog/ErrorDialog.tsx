import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

import { theme } from '@/config/theme';

export const ErrorDialog = ({ open, onClose, message }: { open: boolean; onClose: () => void; message: string }) => (
  <Dialog
    open={open}
    onClose={onClose}
    PaperProps={{
      sx: {
        borderRadius: 3,
        background: theme.palette.turquoise.errorDark,
        color: theme.palette.turquoise.contrastText,
      },
    }}
  >
    <DialogTitle>Error</DialogTitle>
    <DialogContent>
      <DialogContentText>{message}</DialogContentText>
    </DialogContent>
    <DialogActions sx={{ justifyContent: 'center' }}>
      <Button variant="contained" sx={{ background: theme.palette.turquoise.light }} onClick={onClose}>
        Close
      </Button>
    </DialogActions>
  </Dialog>
);

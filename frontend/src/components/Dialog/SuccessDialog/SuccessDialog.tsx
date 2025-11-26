import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

import { theme } from '@/config/theme';

export const SuccessDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
  <Dialog
    open={open}
    onClose={onClose}
    PaperProps={{
      sx: {
        borderRadius: 3,
        background: theme.palette.turquoise.gradient,
        color: theme.palette.turquoise.contrastText,
      },
    }}
  >
    <DialogTitle>Success</DialogTitle>
    <DialogContent>
      <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
        <DialogContentText>User created successfully! Redirecting to login...</DialogContentText>
        <CircularProgress sx={{ color: 'white' }} />
      </Box>
    </DialogContent>
    <DialogActions sx={{ justifyContent: 'center' }}>
      <Button variant="contained" sx={{ background: theme.palette.turquoise.dark }} onClick={onClose}>
        Close
      </Button>
    </DialogActions>
  </Dialog>
);

import { Alert, Snackbar } from '@mui/material';

import { SNACKBAR_DURATION_MS } from '@/common/constants';

interface FeedbackSnackbarProps {
  open: boolean;
  message: string;
  severity?: 'success' | 'error' | 'info' | 'warning';
  onClose: () => void;
  duration?: number;
}

export const FeedbackSnackbar = ({
  open,
  message,
  severity = 'info',
  onClose,
  duration = SNACKBAR_DURATION_MS,
}: FeedbackSnackbarProps) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={duration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} // centrado y más visible
    >
      <Alert
        severity={severity}
        onClose={onClose}
        sx={{
          width: '100%',
          fontSize: '1.1rem',
          p: 2,
          borderRadius: 2,
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

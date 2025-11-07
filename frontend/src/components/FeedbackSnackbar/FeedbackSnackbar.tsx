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
    <Snackbar open={open} autoHideDuration={duration} onClose={onClose}>
      <Alert severity={severity} sx={{ width: '100%' }} onClose={onClose}>
        {message}
      </Alert>
    </Snackbar>
  );
};

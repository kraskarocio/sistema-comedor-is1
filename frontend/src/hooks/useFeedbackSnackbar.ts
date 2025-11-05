import { useCallback, useState } from 'react';

import { SNACKBAR_DURATION_MS } from '@/common/constants';

type SnackbarSeverity = 'success' | 'error' | 'info' | 'warning';

interface SnackbarState {
  open: boolean;
  message: string;
  severity: SnackbarSeverity;
}

export function useFeedbackSnackbar(defaultDuration = SNACKBAR_DURATION_MS) {
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: '',
    severity: 'info',
  });

  const handleClose = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const showSnackbar = useCallback(
    (message: string, severity: SnackbarSeverity = 'info') => {
      setSnackbar({ open: true, message, severity });
      setTimeout(() => handleClose(), defaultDuration);
    },
    [defaultDuration, handleClose],
  );

  return {
    snackbar,
    showSnackbar,
    handleClose,
  };
}

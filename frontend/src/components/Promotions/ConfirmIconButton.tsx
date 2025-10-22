import { CircularProgress, IconButton, Tooltip } from '@mui/material';
import * as React from 'react';

type Props = {
  title: string;
  confirmText?: string;
  onConfirm: () => Promise<void> | void;
  disabled?: boolean;
  children: React.ReactNode; // the icon
};

export function ConfirmIconButton({ title, confirmText = 'Are you sure?', onConfirm, disabled, children }: Props) {
  const [busy, setBusy] = React.useState(false);

  return (
    <Tooltip title={title}>
      <span>
        <IconButton
          onClick={async () => {
            if (!window.confirm(confirmText)) return;
            try {
              setBusy(true);
              await onConfirm();
            } finally {
              setBusy(false);
            }
          }}
          disabled={disabled || busy}
        >
          {busy ? <CircularProgress size={18} /> : children}
        </IconButton>
      </span>
    </Tooltip>
  );
}

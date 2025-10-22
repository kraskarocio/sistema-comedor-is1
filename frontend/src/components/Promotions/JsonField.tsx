import { TextField } from '@mui/material';
import * as React from 'react';

type Props = {
  label: string;
  value: unknown;
  onChange: (json: unknown) => void;
  minRows?: number;
  errorText?: string | null;
};

export function JsonField({ label, value, onChange, minRows = 6, errorText }: Props) {
  const [text, setText] = React.useState<string>(() => (value == null ? '' : JSON.stringify(value, null, 2)));
  const [error, setError] = React.useState<string | null>(errorText ?? null);

  React.useEffect(() => {
    setText(value == null ? '' : JSON.stringify(value, null, 2));
  }, [value]);

  return (
    <TextField
      label={label}
      value={text}
      onChange={(e) => {
        const t = e.target.value;
        setText(t);
        try {
          const parsed = t.trim() === '' ? null : JSON.parse(t);
          setError(null);
          onChange(parsed as unknown);
        } catch (err: any) {
          setError(err?.message || 'Invalid JSON');
        }
      }}
      multiline
      fullWidth
      minRows={minRows}
      InputProps={{ sx: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }}
      error={!!error}
      helperText={error ?? ' '}
    />
  );
}

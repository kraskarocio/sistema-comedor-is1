import { TextField } from '@mui/material';
import * as React from 'react';
import { z } from 'zod';

type Props<T> = {
  label: string;
  value: T | null | undefined;
  onChange: (json: T | null, valid: boolean) => void;
  schema?: z.ZodType<T>;
  minRows?: number;
  errorText?: string | null;
};

export function JsonField<T>({ label, value, onChange, schema, minRows = 6, errorText }: Props<T>) {
  const [text, setText] = React.useState<string>(() => (value == null ? '' : JSON.stringify(value, null, 2)));
  const [error, setError] = React.useState<string | null>(errorText ?? null);

  React.useEffect(() => {
    setText(value == null ? '' : JSON.stringify(value, null, 2));
  }, [value]);

  React.useEffect(() => {
    setError(errorText ?? null);
  }, [errorText]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const t = e.target.value;
    setText(t);
    try {
      const parsed = t.trim() === '' ? null : JSON.parse(t);

      if (parsed === null) {
        setError(null);
        onChange(null, true);
        return;
      }

      if (schema) {
        const res = schema.safeParse(parsed);
        if (!res.success) {
          setError(res.error.issues[0]?.message ?? 'Invalid JSON');
          onChange(null, false);
          return;
        }
        setError(null);
        onChange(res.data as T, true);
      } else {
        setError(null);
        onChange(parsed as T, true);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid JSON');
      onChange(null, false);
    }
  };

  return (
    <TextField
      label={label}
      value={text}
      onChange={handleChange}
      multiline
      fullWidth
      minRows={minRows}
      slotProps={{
        input: { sx: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } },
      }}
      error={!!error}
      helperText={error ?? ' '}
    />
  );
}

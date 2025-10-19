import TextFieldMUI from '@mui/material/TextField';

import { useFieldContext } from '@/config/form-context';

export const TextField = ({ label, testId }: { label: string; testId?: string }) => {
  return <FieldWithType type="text" label={label} testId={testId} />;
};

export const NumberField = ({ label, testId }: { label: string; testId?: string }) => {
  return <FieldWithType type="number" label={label} testId={testId} />;
};

export const PasswordField = ({ label }: { label: string }) => {
  return <FieldWithType type="password" label={label} testId="password-input" />;
};

const FieldWithType = ({ label, type, testId }: { label: string; type: string; testId?: string }) => {
  const field = useFieldContext<string>();
  const errorMessage = field.state.meta.errors[0]?.message || '';

  return (
    <TextFieldMUI
      type={type}
      id="outlined-required"
      label={label}
      fullWidth
      onBlur={field.handleBlur}
      value={field.state.value ?? ''}
      onChange={(e) => field.handleChange(e.target.value)}
      error={!!errorMessage}
      helperText={errorMessage || ' '}
      slotProps={{
        formHelperText: { sx: { minHeight: '1rem' } },
      }}
      data-testid={testId}
    />
  );
};

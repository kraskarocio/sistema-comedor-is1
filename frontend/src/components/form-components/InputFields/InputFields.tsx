import { PhotoCamera, Visibility, VisibilityOff } from '@mui/icons-material';
import { Avatar, IconButton, InputAdornment, Typography } from '@mui/material';
import TextFieldMUI from '@mui/material/TextField';
import { useEffect, useId, useState } from 'react';

import { useFieldContext } from '@/config/form-context';

import { BoxIcon } from './inputFields.styles';

type FieldImageProps = {
  screen: string;
  label: string;
  testId?: string;
  fallbackIcon?: React.ReactNode;
};

type FieldProps = {
  label: string;
  testId?: string;
};

export const TextField = ({ label, testId }: FieldProps) => {
  return <FieldWithType type="text" label={label} testId={testId} />;
};

export const PasswordField = ({ label }: FieldProps) => {
  return <FieldWithType type="password" label={label} testId="password-input" />;
};

export const ImageField = ({ label, testId, fallbackIcon, screen }: FieldImageProps) => {
  return <FieldImage screen={screen} label={label} testId={testId} fallbackIcon={fallbackIcon} />;
};

const FieldWithType = ({ label, type, testId }: { label: string; type: string; testId?: string }) => {
  const id = useId();
  const field = useFieldContext<string>();
  const errorMessage = field.state.meta.errors[0]?.message || '';
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';

  return (
    <TextFieldMUI
      type={isPassword ? (showPassword ? 'text' : 'password') : type}
      id={id}
      label={label}
      fullWidth
      onBlur={field.handleBlur}
      value={field.state.value ?? ''}
      onChange={(e) => field.handleChange(e.target.value)}
      error={!!errorMessage}
      helperText={errorMessage || ' '}
      data-testid={testId}
      slotProps={{
        formHelperText: { sx: { minHeight: '1rem' } },
        input: isPassword
          ? {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((prev: boolean) => !prev)}
                    edge="end"
                    aria-label="toggle password visibility"
                  >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              ),
            }
          : undefined,
      }}
    />
  );
};

export const NumberField = ({ label, testId }: FieldProps) => {
  const id = useId();
  const field = useFieldContext<number>();
  const errorMessage = field.state.meta.errors[0]?.message || '';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const parsed = value === '' ? 0 : parseInt(value, 10);
    field.handleChange(parsed);
  };

  return (
    <TextFieldMUI
      type="number"
      id={id}
      label={label}
      fullWidth
      value={field.state.value ?? ''}
      onChange={handleChange}
      onBlur={field.handleBlur}
      error={!!errorMessage}
      helperText={errorMessage || ' '}
      data-testid={testId}
      slotProps={{
        formHelperText: { sx: { minHeight: '1rem' } },
      }}
    />
  );
};

const FieldImage = ({ label, testId, fallbackIcon, screen }: FieldImageProps) => {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const id = useId();
  const field = useFieldContext<string>();

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPhotoPreview(result);
        field.handleChange(result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      {screen === 'SIGN_UP' || photoPreview ? (
        <Avatar src={photoPreview || undefined} sx={{ width: 100, height: 100 }} data-testid="photo-preview" />
      ) : (
        <BoxIcon data-testid="photo-placeholder">{fallbackIcon}</BoxIcon>
      )}
      <input
        accept="image/jpeg,image/png,image/jpg"
        style={{ display: 'none' }}
        id={id}
        type="file"
        onChange={handlePhotoUpload}
        data-testid={testId}
      />
      <label htmlFor={id}>
        <IconButton color="primary" component="span" sx={{ color: '#29c4b5' }}>
          <PhotoCamera />
        </IconButton>
      </label>
      <Typography variant="caption" color="textSecondary">
        {label}
      </Typography>
    </>
  );
};

export const PriceField = ({ label, testId }: { label: string; testId?: string }) => {
  const id = useId();
  const field = useFieldContext<number>();
  const errorMessage = field.state.meta.errors[0]?.message || '';
  const [displayValue, setDisplayValue] = useState('');

  const formatPriceInput = (value: string) => {
    // Allow only digits and a single comma
    const cleaned = value.replace(/[^\d,]/g, '');

    // If there's more than one comma, discard the extras
    const parts = cleaned.split(',');
    const integerPart = parts[0];
    const decimalPart = parts[1] ?? '';

    // Format thousands using dot separators
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    const formatted =
      decimalPart !== ''
        ? `${formattedInteger},${decimalPart}`
        : cleaned.includes(',')
          ? `${formattedInteger},`
          : formattedInteger;

    return formatted;
  };

  const handleChange = (value: string) => {
    const formatted = formatPriceInput(value);
    setDisplayValue(formatted);

    const numericValue = parseFloat(value.replace(/\./g, '').replace(',', '.'));
    field.handleChange(numericValue);
  };

  useEffect(() => {
    if (field.state.value !== undefined) {
      const raw = String(field.state.value).replace('.', ',');
      const formatted = formatPriceInput(raw);
      setDisplayValue(formatted);
    }
  }, [field.state.value]);

  return (
    <TextFieldMUI
      type="text"
      id={id}
      label={label}
      fullWidth
      value={displayValue}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={field.handleBlur}
      error={!!errorMessage}
      helperText={errorMessage || ' '}
      data-testid={testId}
      slotProps={{
        input: {
          startAdornment: <InputAdornment position="start">$</InputAdornment>,
        },
        formHelperText: {
          sx: { minHeight: '1rem' },
        },
      }}
    />
  );
};

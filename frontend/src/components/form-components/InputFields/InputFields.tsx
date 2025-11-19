import { PhotoCamera, Visibility, VisibilityOff } from '@mui/icons-material';
import { Avatar, IconButton, InputAdornment, TextField as TextFieldMUI, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useEffect, useId, useState } from 'react';

import { useFieldContext } from '@/config/form-context';
import { uploadImage } from '@/services/uploadImage';
import { formatPriceInput } from '@/utils/formatter';

import { BoxIcon, commonFieldSx } from './inputFields.styles';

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

export const CardNumberField = ({ label, testId }: FieldProps) => {
  return <FieldWithType label={label} testId={testId} maxLength={16} inputMode="numeric" type="text" />;
};

export const CardExpiryField = ({ label, testId }: FieldProps) => {
  return <FieldWithType label={label} testId={testId} maxLength={5} inputMode="numeric" type="text" />;
};

export const CardCVVField = ({ label, testId }: FieldProps) => {
  return <FieldWithType label={label} testId={testId} maxLength={4} inputMode="numeric" type="password" />;
};

const FieldWithType = ({
  label,
  type,
  testId,
  maxLength,
  inputMode,
}: {
  label: string;
  type: string;
  testId?: string;
  maxLength?: number;
  inputMode?: 'text' | 'numeric';
}) => {
  const theme = useTheme();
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
      sx={commonFieldSx}
      inputProps={{
        maxLength,
        inputMode,
      }}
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
                    sx={{
                      color: theme.palette.turquoise.main,
                      '&:hover': { color: theme.palette.turquoise.dark },
                    }}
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
  const field = useFieldContext<number | string | undefined>();
  const errorMessage = field.state.meta.errors[0]?.message || '';
  const displayValue = field.state.value !== undefined ? String(field.state.value) : '';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const cleaned = value.replace(/[^\d]/g, '');

    if (cleaned === '') {
      field.handleChange('');
    } else {
      const parsed = parseInt(cleaned, 10);
      field.handleChange(parsed);
    }
  };

  return (
    <TextFieldMUI
      type="text"
      id={id}
      label={label}
      fullWidth
      value={displayValue}
      onChange={handleChange}
      onBlur={field.handleBlur}
      error={!!errorMessage}
      helperText={errorMessage || ' '}
      data-testid={testId}
      sx={commonFieldSx}
      slotProps={{
        formHelperText: { sx: { minHeight: '1rem' } },
      }}
    />
  );
};

export const ImageField = ({ label, testId, fallbackIcon, screen }: FieldImageProps) => {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const id = useId();
  const field = useFieldContext<string>();
  const errorMessage = field.state.meta.errors[0]?.message || '';

  useEffect(() => {
    if (!field.state.value) {
      setPhotoPreview(null);
    }
  }, [field.state.value]);

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        // Show preview immediately
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          setPhotoPreview(result);
        };
        reader.readAsDataURL(file);

        // Upload to Supabase
        setIsUploading(true);
        const result = await uploadImage(file);
        field.handleChange(result.url);
        field.handleBlur();
      } catch (error) {
        console.error('Error uploading image:', error);
        // Keep the preview but don't set the field value if upload fails
        setPhotoPreview(null);
      } finally {
        setIsUploading(false);
      }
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
        onBlur={field.handleBlur}
        disabled={isUploading}
        data-testid={testId}
      />
      <label htmlFor={id}>
        <IconButton color="primary" component="span" sx={{ color: '#29c4b5' }} disabled={isUploading}>
          <PhotoCamera />
        </IconButton>
      </label>
      <Typography variant="caption" color="textSecondary">
        {isUploading ? 'Uploading...' : label}
      </Typography>
      {errorMessage && (
        <Typography variant="caption" color="error">
          {errorMessage}
        </Typography>
      )}
    </>
  );
};

export const PriceField = ({ label, testId }: { label: string; testId?: string }) => {
  const id = useId();
  const field = useFieldContext<number | string | undefined>();
  const errorMessage = field.state.meta.errors[0]?.message || '';
  const [displayValue, setDisplayValue] = useState('');

  const handleChange = (value: string) => {
    const formatted = formatPriceInput(value);
    setDisplayValue(formatted);
    if (formatted === '') {
      field.handleChange('');
    } else {
      const numericValue = parseFloat(value.replace(/\./g, '').replace(',', '.'));
      field.handleChange(numericValue);
    }
  };

  useEffect(() => {
    if (field.state.value === undefined || field.state.value === '') {
      setDisplayValue('');
    } else {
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
      sx={commonFieldSx}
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

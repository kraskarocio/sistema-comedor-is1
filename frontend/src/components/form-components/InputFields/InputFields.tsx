import { PhotoCamera, Visibility, VisibilityOff } from '@mui/icons-material';
import { Avatar, Box, IconButton, InputAdornment, Typography } from '@mui/material';
import TextFieldMUI from '@mui/material/TextField';
import { useId, useState } from 'react';

import { useFieldContext } from '@/config/form-context';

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

export const NumberField = ({ label, testId }: FieldProps) => {
  return <FieldWithType type="number" label={label} testId={testId} />;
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

const FieldImage = ({ label, testId, fallbackIcon, screen }: FieldImageProps) => {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const id = useId();

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      {screen === 'SIGN_UP' ? (
        <Avatar src={photoPreview || undefined} sx={{ width: 100, height: 100 }} data-testid="photo-preview" />
      ) : (
        <Box
          sx={{
            width: 100,
            height: 100,
            borderRadius: '50%',
            backgroundColor: '#f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          data-testid="photo-placeholder"
        >
          {fallbackIcon}
        </Box>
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

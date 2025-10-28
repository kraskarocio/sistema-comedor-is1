import { PhotoCamera, Visibility, VisibilityOff } from '@mui/icons-material';
import { Avatar, IconButton, InputAdornment, Typography } from '@mui/material';
import TextFieldMUI from '@mui/material/TextField';
import { useState } from 'react';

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

export const ImageField = ({ label, testId }: { label: string; testId?: string }) => {
  return <FieldImage label={label} testId={testId} />;
};

const FieldWithType = ({ label, type, testId }: { label: string; type: string; testId?: string }) => {
  const field = useFieldContext<string>();
  const errorMessage = field.state.meta.errors[0]?.message || '';
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';

  return (
    <TextFieldMUI
      type={isPassword ? (showPassword ? 'text' : 'password') : type}
      id="outlined-required"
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

const FieldImage = ({ label, testId }: { label: string; testId?: string }) => {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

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
      <Avatar src={photoPreview || undefined} sx={{ width: 100, height: 100 }} data-testid="photo-preview" />
      <input
        accept="image/jpeg,image/png,image/jpg"
        style={{ display: 'none' }}
        id="photo-upload"
        type="file"
        onChange={handlePhotoUpload}
        data-testid={testId}
      />
      <label htmlFor="photo-upload">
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

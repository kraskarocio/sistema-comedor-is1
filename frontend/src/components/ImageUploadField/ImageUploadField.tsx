import { PhotoCamera } from '@mui/icons-material';
import { Avatar, Box, CircularProgress, IconButton, Typography } from '@mui/material';
import { useEffect, useId, useState } from 'react';

import { useFieldContext } from '@/config/form-context';
import { isValidImageUrl, uploadImage, validateImageFile } from '@/services/uploadImage';

interface ImageUploadFieldProps {
  label: string;
  testId?: string;
  fallbackIcon?: React.ReactNode;
  maxSize?: number;
  allowedMimeTypes?: string[];
}


export const ImageUploadField = ({
  label,
  testId,
  fallbackIcon,
  maxSize = 5 * 1024 * 1024,
  allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
}: ImageUploadFieldProps) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = useId();
  const field = useFieldContext<string>();

  // Initialize preview from existing URL
  useEffect(() => {
    if (field.state.value && isValidImageUrl(field.state.value)) {
      setPreview(field.state.value);
    }
  }, [field.state.value]);

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);

    try {
      // Validate file
      const validation = validateImageFile(file, maxSize, allowedMimeTypes);
      if (!validation.valid) {
        setError(validation.error || 'Validation failed');
        setIsUploading(false);
        return;
      }

      // Show preview immediately
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreview(result);
      };
      reader.readAsDataURL(file);

      // Upload to Supabase
      const result = await uploadImage(file, {
        folderPath: 'products',
        maxSize,
        allowedMimeTypes,
      });

      // Store the public URL in the form field
      field.handleChange(result.url);
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload image';
      setError(errorMessage);
      console.error('Error uploading image:', err);
      setPreview(null);
    } finally {
      setIsUploading(false);
    }
  };

  const displayImage = preview || (field.state.value && isValidImageUrl(field.state.value) ? field.state.value : null);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
      <Box sx={{ position: 'relative' }}>
        {displayImage ? (
          <Avatar
            src={displayImage}
            sx={{ width: 120, height: 120, bgcolor: '#f5f5f5' }}
            data-testid="photo-preview"
          />
        ) : (
          <Box
            sx={{
              width: 120,
              height: 120,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: '#f5f5f5',
              borderRadius: '50%',
            }}
            data-testid="photo-placeholder"
          >
            {fallbackIcon || <PhotoCamera sx={{ fontSize: 48, color: '#ccc' }} />}
          </Box>
        )}

        {isUploading && (
          <CircularProgress
            size={24}
            sx={{ position: 'absolute', bottom: 10, right: 10 }}
          />
        )}
      </Box>

      <input
        accept={allowedMimeTypes.join(',')}
        style={{ display: 'none' }}
        id={id}
        type="file"
        onChange={handlePhotoUpload}
        disabled={isUploading}
        data-testid={testId}
      />

      <label htmlFor={id}>
        <IconButton
          color="primary"
          component="span"
          sx={{ color: '#29c4b5' }}
          disabled={isUploading}
        >
          <PhotoCamera />
        </IconButton>
      </label>

      <Typography variant="caption" color="textSecondary" sx={{ textAlign: 'center', maxWidth: 150 }}>
        {error ? (
          <Typography variant="caption" sx={{ color: 'error.main' }}>
            {error}
          </Typography>
        ) : isUploading ? (
          'Uploading...'
        ) : (
          label
        )}
      </Typography>

      {error && (
        <Typography variant="caption" sx={{ color: 'error.main', mt: 1, textAlign: 'center' }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};

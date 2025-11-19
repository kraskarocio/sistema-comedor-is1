import { PhotoCamera } from '@mui/icons-material';
import { Avatar, Box, CircularProgress, IconButton, Typography } from '@mui/material';
import { useEffect, useId, useState } from 'react';

import { isValidImageUrl, uploadImage, validateImageFile } from '@/services/uploadImage';

interface PromotionImageFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  onErrorChange?: (error: string | undefined) => void;
  maxSize?: number;
  allowedMimeTypes?: string[];
}


export const PromotionImageField = ({
  value,
  onChange,
  error,
  onErrorChange,
  maxSize = 5 * 1024 * 1024,
  allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
}: PromotionImageFieldProps) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const id = useId();

  // Initialize preview from existing URL
  useEffect(() => {
    if (value && isValidImageUrl(value)) {
      setPreview(value);
    }
  }, [value]);

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    onErrorChange?.(undefined);

    try {
      // Validate file
      const validation = validateImageFile(file, maxSize, allowedMimeTypes);
      if (!validation.valid) {
        const errorMsg = validation.error || 'Validation failed';
        onErrorChange?.(errorMsg);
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
        folderPath: 'promotions',
        maxSize,
        allowedMimeTypes,
      });

      // Update the URL in parent
      onChange(result.url);
      onErrorChange?.(undefined);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload image';
      onErrorChange?.(errorMessage);
      console.error('Error uploading image:', err);
      setPreview(null);
    } finally {
      setIsUploading(false);
    }
  };

  const displayImage = preview || (value && isValidImageUrl(value) ? value : null);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
      <Box sx={{ position: 'relative' }}>
        {displayImage ? (
          <Avatar
            src={displayImage}
            sx={{ width: 100, height: 100, bgcolor: '#f5f5f5' }}
            data-testid="promo-photo-preview"
          />
        ) : (
          <Box
            sx={{
              width: 100,
              height: 100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: '#f5f5f5',
              borderRadius: '50%',
              border: error ? '2px solid #d32f2f' : 'none',
            }}
            data-testid="promo-photo-placeholder"
          >
            <PhotoCamera sx={{ fontSize: 48, color: error ? '#d32f2f' : '#ccc' }} />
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
        data-testid="promo-photo-input"
      />

      <label htmlFor={id}>
        <IconButton
          color="primary"
          component="span"
          sx={{ color: error ? '#d32f2f' : '#29c4b5' }}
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
          'Upload promotion image'
        )}
      </Typography>

      {error && (
        <Typography variant="caption" sx={{ color: 'error.main', mt: 0.5, textAlign: 'center' }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};

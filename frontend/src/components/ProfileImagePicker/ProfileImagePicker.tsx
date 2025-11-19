import { PhotoCamera } from '@mui/icons-material';
import { Avatar, Box, Button, CircularProgress, Typography } from '@mui/material';
import { useId, useState } from 'react';

import { theme } from '@/config/theme';
import { isValidImageUrl, uploadImage, validateImageFile } from '@/services/uploadImage';

interface ProfileImagePickerProps {
  currentImageUrl?: string;
  username: string;
  onImageUpload: (imageUrl: string) => Promise<void>;
  onError?: (error: string) => void;
}

export const ProfileImagePicker = ({
  currentImageUrl,
  username,
  onImageUpload,
  onError,
}: ProfileImagePickerProps) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);

    try {
      // Validate file
      const validation = validateImageFile(file, 5 * 1024 * 1024, [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
      ]);
      if (!validation.valid) {
        const errorMsg = validation.error || 'Validation failed';
        setError(errorMsg);
        onError?.(errorMsg);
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
        folderPath: 'user-avatars',
        maxSize: 5 * 1024 * 1024,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      });

      // Update user profile with new image URL
      await onImageUpload(result.url);
      setError(null);
      setPreview(null); // Clear preview after success
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload image';
      setError(errorMessage);
      onError?.(errorMessage);
      console.error('Error uploading image:', err);
      setPreview(null);
    } finally {
      setIsUploading(false);
    }
  };

  const displayImage =
    preview || (currentImageUrl && isValidImageUrl(currentImageUrl) ? currentImageUrl : null);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <Box sx={{ position: 'relative' }}>
        {displayImage ? (
          <Avatar
            alt={username}
            src={displayImage}
            sx={{
              width: 150,
              height: 150,
              bgcolor: theme.palette.turquoise.main,
              fontSize: '3rem',
            }}
          />
        ) : (
          <Avatar
            sx={{
              width: 150,
              height: 150,
              bgcolor: theme.palette.turquoise.main,
              fontSize: '3rem',
            }}
          >
            {username?.charAt(0).toUpperCase()}
          </Avatar>
        )}

        {isUploading && (
          <CircularProgress
            size={50}
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
        )}
      </Box>

      <input
        accept="image/jpeg,image/png,image/gif,image/webp"
        style={{ display: 'none' }}
        id={id}
        type="file"
        onChange={handlePhotoUpload}
        disabled={isUploading}
        data-testid="profile-photo-input"
      />

      <label htmlFor={id}>
        <Button
          variant="contained"
          component="span"
          startIcon={<PhotoCamera />}
          disabled={isUploading}
          sx={{
            backgroundColor: theme.palette.turquoise.main,
            '&:hover': {
              backgroundColor: theme.palette.turquoise.dark,
            },
            textTransform: 'none',
            fontWeight: 500,
          }}
        >
          {isUploading ? 'Uploading...' : 'Change Photo'}
        </Button>
      </label>

      {error && (
        <Typography sx={{ color: 'error.main', textAlign: 'center', fontSize: '0.875rem' }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};

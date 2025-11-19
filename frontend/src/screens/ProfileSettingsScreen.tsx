import { Box, Button, Card, CardContent, Container, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useLocation } from 'wouter';

import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { ProfileImagePicker } from '@/components/ProfileImagePicker/ProfileImagePicker';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { ProfileLayout } from '@/layouts/ProfileLayout/ProfileLayout';
import { theme } from '@/config/theme';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { useUser, useUpdateUserProfile } from '@/hooks/useUser';

export const ProfileSettingsScreen = () => {
  const [, navigate] = useLocation();
  const { data: user, isLoading, error } = useUser();
  const updateUserProfile = useUpdateUserProfile();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    surname: user?.surname || '',
    username: user?.username || '',
    age: user?.age || '',
    gender: user?.gender || '',
    address: user?.address || '',
  });

  const [isSaving, setIsSaving] = useState(false);

  if (isLoading || !user) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <Typography>Cargando configuración...</Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <Typography color="error">No se pudo cargar la configuración</Typography>
      </Container>
    );
  }

  const handleChange = (field: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleImageUpload = async (imageUrl: string) => {
    try {
      await updateUserProfile({ imageUrl });
      showSnackbar('Foto de perfil actualizada correctamente', 'success');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar foto';
      showSnackbar(errorMessage, 'error');
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateUserProfile({
        name: formData.name,
        surname: formData.surname,
        age: Number(formData.age),
        gender: formData.gender,
        address: formData.address,
      });
      showSnackbar('Perfil actualizado correctamente', 'success');
      setTimeout(() => navigate('/profile'), 1500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al guardar cambios';
      showSnackbar(errorMessage, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ProfileLayout>
      <Container maxWidth="sm">
        <Box mb={3}>
          <ButtonBack to="/profile" />
        </Box>

        <Card
          sx={{
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            borderRadius: 2,
          }}
        >
          <CardContent sx={{ pt: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3, textAlign: 'center' }}>
              Configuración del Perfil
            </Typography>

            {/* Image Picker */}
            <Box sx={{ mb: 4 }}>
              <ProfileImagePicker
                currentImageUrl={user.imageUrl}
                username={user.username}
                onImageUpload={handleImageUpload}
                onError={(error) => showSnackbar(error, 'error')}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
              <TextField
                label="Nombre"
                value={formData.name}
                onChange={handleChange('name')}
                fullWidth
                size="small"
                variant="outlined"
              />
              <TextField
                label="Apellido"
                value={formData.surname}
                onChange={handleChange('surname')}
                fullWidth
                size="small"
                variant="outlined"
              />
              <TextField
                label="Edad"
                type="number"
                value={formData.age}
                onChange={handleChange('age')}
                fullWidth
                size="small"
                variant="outlined"
              />
              <TextField
                label="Género"
                value={formData.gender}
                onChange={handleChange('gender')}
                fullWidth
                size="small"
                variant="outlined"
                select
                SelectProps={{
                  native: true,
                }}
              >
                <option value="">Seleccionar...</option>
                <option value="Male">Masculino</option>
                <option value="Female">Femenino</option>
                <option value="Other">Otro</option>
              </TextField>
              <TextField
                label="Dirección"
                value={formData.address}
                onChange={handleChange('address')}
                fullWidth
                size="small"
                variant="outlined"
                sx={{ gridColumn: '1 / -1' }}
              />
            </Box>

            {/* Username (Read-only) */}
            <TextField
              label="Usuario"
              value={formData.username}
              fullWidth
              size="small"
              variant="outlined"
              disabled
              sx={{ mb: 3, gridColumn: '1 / -1' }}
            />

            {/* Buttons */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => navigate('/profile')}
                sx={{
                  textTransform: 'none',
                  fontWeight: 500,
                  borderColor: theme.palette.turquoise.main,
                  color: theme.palette.turquoise.main,
                }}
              >
                Cancelar
              </Button>
              <Button
                variant="contained"
                fullWidth
                onClick={handleSave}
                disabled={isSaving}
                sx={{
                  backgroundColor: theme.palette.turquoise.main,
                  '&:hover': {
                    backgroundColor: theme.palette.turquoise.dark,
                  },
                  textTransform: 'none',
                  fontWeight: 500,
                }}
              >
                {isSaving ? 'Guardando...' : 'Guardar Cambios'}
              </Button>
            </Box>
          </CardContent>
        </Card>

        <FeedbackSnackbar {...snackbar} onClose={handleClose} />
      </Container>
    </ProfileLayout>
  );
};

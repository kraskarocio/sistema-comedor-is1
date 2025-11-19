import { Avatar, Box, Button, Card, CardContent, Container, Typography } from '@mui/material';
import { useLocation } from 'wouter';

import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { ProfileLayout } from '@/layouts/ProfileLayout/ProfileLayout';
import { theme } from '@/config/theme';
import { useUser } from '@/hooks/useUser';

export const ProfileScreen = () => {
  const [, navigate] = useLocation();
  const { data: user, isLoading, error } = useUser();

  if (isLoading) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <Typography>Cargando perfil...</Typography>
      </Container>
    );
  }

  if (error || !user) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <Typography color="error">No se pudo cargar el perfil</Typography>
      </Container>
    );
  }

  return (
    <ProfileLayout>
      <Container maxWidth="sm">
        <Box mb={3}>
          <ButtonBack to="/" />
        </Box>

        <Card
          sx={{
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            borderRadius: 2,
          }}
        >
          <CardContent sx={{ textAlign: 'center', pt: 4 }}>
            {/* Avatar */}
            <Avatar
              alt={user.username}
              src={user.imageUrl}
              sx={{
                width: 120,
                height: 120,
                bgcolor: theme.palette.turquoise.main,
                fontSize: '2.5rem',
                margin: '0 auto 2rem',
                border: `4px solid ${theme.palette.turquoise.main}`,
              }}
            >
              {user.username?.charAt(0).toUpperCase()}
            </Avatar>

            {/* User Info */}
            <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 0.5 }}>
              {user.name} {user.surname}
            </Typography>

            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              @{user.username}
            </Typography>

            {/* Info Grid */}
            <Box sx={{ textAlign: 'left', mb: 3, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <InfoField label="Email" value={user.email} />
              <InfoField label="Edad" value={user.age.toString()} />
              <InfoField label="Género" value={user.gender} />
              <InfoField label="Rol" value={user.role} />
              <Box sx={{ gridColumn: '1 / -1' }}>
                <InfoField label="Dirección" value={user.address} />
              </Box>
            </Box>

            {/* Edit Button */}
            <Button
              variant="contained"
              fullWidth
              onClick={() => navigate('/profile/settings')}
              sx={{
                backgroundColor: theme.palette.turquoise.main,
                '&:hover': {
                  backgroundColor: theme.palette.turquoise.dark,
                },
                textTransform: 'none',
                fontWeight: 500,
                py: 1.5,
              }}
            >
              Editar Perfil
            </Button>
          </CardContent>
        </Card>
      </Container>
    </ProfileLayout>
  );
};

interface InfoFieldProps {
  label: string;
  value: string;
}

const InfoField = ({ label, value }: InfoFieldProps) => (
  <Box>
    <Typography
      variant="caption"
      sx={{
        color: theme.palette.turquoise.main,
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
      }}
    >
      {label}
    </Typography>
    <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 500 }}>
      {value}
    </Typography>
  </Box>
);

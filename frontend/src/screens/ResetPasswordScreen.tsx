import LockResetIcon from '@mui/icons-material/LockReset';
import { Alert, Avatar, Container, Paper, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useEffect, useState } from 'react';

import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { useAppForm } from '@/config/use-app-form';
import { ResetPasswordSchema } from '@/models/User';
import { usePasswordResetSubmit } from '@/services/resetPasswordService.ts';

export function ResetPasswordScreen() {
  const theme = useTheme();
  const [mensaje, setMensaje] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
    backgroundColor: string;
  }>({ type: 'info', message: '', backgroundColor: '' });

  const [token, setToken] = useState('');

  const { mutate: passwordResetMutation, error, isPending } = usePasswordResetSubmit();

  const formData = useAppForm({
    defaultValues: {
      password: '',
    },
    validators: {
      onChange: ResetPasswordSchema,
    },
    onSubmit: async ({ value }) => {
      handleSubmit(value.password);
    },
  });

  useEffect(() => {
    const url = new URL(window.location.href);
    const tokenParam = url.searchParams.get('token');
    if (tokenParam) setToken(tokenParam);
  }, []);

  const handleSubmit = async (newPassword: string) => {
    if (!token) {
      setMensaje({
        type: 'error',
        message: 'Invalid or missing token.',
        backgroundColor: theme.palette.turquoise.errorDark,
      });
      return;
    }

    passwordResetMutation(
      { token, newPassword },
      {
        onSuccess: () => {
          setMensaje({
            type: 'success',
            message: 'Your password has been successfully updated!',
            backgroundColor: theme.palette.turquoise.successDark,
          });
          setTimeout(() => {
            window.location.href = '/login';
          }, 1500);
        },
        onError: () => {
          // setMensaje(err.message ?? 'Something went wrong. Please try again.');
          setMensaje({
            type: 'error',
            message: '',
            backgroundColor: theme.palette.turquoise.errorDark,
          });
        },
      },
    );
  };

  return (
    <CommonLayout>
      <Container maxWidth="xs" component="main">
        <Paper
          elevation={6}
          sx={{
            p: 4,
            borderRadius: 4,
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
          }}
        >
          <Avatar sx={{ m: '0 auto 1rem', bgcolor: theme.palette.turquoise.main, width: 56, height: 56 }}>
            <LockResetIcon fontSize="medium" />
          </Avatar>

          <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.dark }}>
            Update your password
          </Typography>
          <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary, mb: 3 }}>
            Type your new password to update your account
          </Typography>

          <formData.AppForm>
            <formData.FormContainer extraError={error} isLoading={isPending} submitLabel="Change Password">
              <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
            </formData.FormContainer>
          </formData.AppForm>

          {mensaje.message && (
            <Alert
              severity={mensaje.type}
              sx={{
                mt: 2,
                color: 'white',
                fontWeight: 'bold',
                bgcolor: mensaje.backgroundColor,
              }}
            >
              {mensaje.message}
            </Alert>
          )}
        </Paper>
      </Container>
    </CommonLayout>
  );
}

/* eslint-disable @typescript-eslint/no-explicit-any */
import LockResetIcon from '@mui/icons-material/LockReset';
import { Avatar, Container, Paper, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useState } from 'react';

import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { useAppForm } from '@/config/use-app-form';
import { ForgotPasswordSchema } from '@/models/User';
import { usePasswordResetRequest } from '@/services/FFFForgotPasswordService';

export function ForgotPasswordScreen() {
  const theme = useTheme();
  const [mensaje, setMensaje] = useState('');
  const { mutate: resetSubmit, error, isPending } = usePasswordResetRequest();

  const formData = useAppForm({
    defaultValues: {
      email: '',
    },
    validators: {
      onChange: ForgotPasswordSchema,
    },
    onSubmit: async ({ value }) => {
      resetSubmit(value, {
        onSuccess: () => {
          setMensaje('Check your email to reset your password');
        },
        onError: () => {
          // setMensaje(err.message ?? 'Something went wrong. Please try again.');
          setMensaje('');
        },
      });
    },
  });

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
            Reset your password
          </Typography>
          <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary, mb: 3 }}>
            Enter your email to receive the reset link
          </Typography>

          <formData.AppForm>
            <formData.FormContainer extraError={error} isLoading={isPending} submitLabel="Send reset link">
              <formData.AppField
                name="email"
                children={(field) => <field.TextField label="Email" testId="email-input" />}
              />
            </formData.FormContainer>
          </formData.AppForm>

          {mensaje && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {mensaje}
            </Typography>
          )}
        </Paper>
      </Container>
    </CommonLayout>
  );
}

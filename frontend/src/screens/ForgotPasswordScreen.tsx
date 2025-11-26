import LockResetIcon from '@mui/icons-material/LockReset';
import { Alert, Avatar, Container, Paper, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useState } from 'react';

import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { useAppForm } from '@/config/use-app-form';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { ForgotPasswordSchema } from '@/models/User';
import { usePasswordResetRequest } from '@/services/ForgotPasswordService';

export function ForgotPasswordScreen() {
  const theme = useTheme();
  const [message, setMessage] = useState<string | null>(null);
  const [severity, setSeverity] = useState<'success' | 'error'>('success');
  const { mutate: resetSubmit, isPending } = usePasswordResetRequest();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();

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
          setSeverity('success');
          setMessage('Check your email to reset your password');
          // showSnackbar('Check your email to reset your password', 'success');
        },
        onError: (err: any) => {
          console.log(err);
          showSnackbar(err?.detail || 'Something went wrong. Please try again.', 'error');
        },
      });
    },
  });

  return (
    <CommonLayout>
      <Container maxWidth="sm" sx={{ py: 4 }}>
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
          <Typography variant="h4" fontWeight="bold" sx={{ color: theme.palette.turquoise.dark }}>
            Reset Password
          </Typography>
          <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary, mb: 3 }}>
            Please enter your new password
          </Typography>

          <formData.AppForm>
            <formData.FormContainer isLoading={isPending} submitLabel="Send reset link">
              <formData.AppField
                name="email"
                children={(field) => <field.TextField label="Email" testId="email-input" />}
              />
            </formData.FormContainer>
          </formData.AppForm>

          <FeedbackSnackbar
            open={snackbar.open}
            message={snackbar.message}
            severity={snackbar.severity}
            onClose={handleClose}
          />

          {message && (
            <Alert
              severity={severity}
              sx={{
                mt: 3,
                fontSize: '1rem',
                p: 2,
                borderRadius: 2,
              }}
            >
              {message}
            </Alert>
          )}
        </Paper>
      </Container>
    </CommonLayout>
  );
}

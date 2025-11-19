/* eslint-disable @typescript-eslint/no-explicit-any */
import LockResetIcon from '@mui/icons-material/LockReset';
import { Avatar, Button, Container, Paper, TextField, Typography, Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useState, useEffect } from 'react';
import { usePasswordResetSubmit } from '@/services/resetPasswordService.ts';
import { CommonLayout } from '@/components/CommonLayout/CommonLayout';

export function ResetPasswordScreen() {
  const theme = useTheme();
  const [newPassword, setNewPassword] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [token, setToken] = useState('');

  const passwordResetMutation = usePasswordResetSubmit();

  useEffect(() => {
    const url = new URL(window.location.href);
    const tokenParam = url.searchParams.get('token');
    if (tokenParam) setToken(tokenParam);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      setMensaje('Invalid or missing token.');
      return;
    }

    try {
      await passwordResetMutation.mutateAsync({ token, newPassword });
      setMensaje('Your password has been successfully updated!');

      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    } catch (err: any) {
      setMensaje(err.message);
    }
  };

  const isSubmitting = passwordResetMutation.status === 'pending';

  return (
    <CommonLayout>
      <Container maxWidth="xs" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <Paper
          elevation={6}
          sx={{ p: 4, borderRadius: 4, textAlign: 'center', backdropFilter: 'blur(8px)', width: '100%' }}
        >
          <Avatar
            sx={{ m: '0 auto 1rem', bgcolor: theme.palette.turquoise.main, width: 56, height: 56 }}
          >
            <LockResetIcon fontSize="medium" />
          </Avatar>

          <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.dark }}>
            Set a new password
          </Typography>
          <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary, mb: 3 }}>
            Enter your new password below
          </Typography>

          <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
            <TextField
              fullWidth
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isSubmitting}
              sx={{ bgcolor: theme.palette.turquoise.main, '&:hover': { bgcolor: theme.palette.turquoise.dark } }}
            >
              {isSubmitting ? 'Submitting...' : 'Change Password'}
            </Button>
          </Box>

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

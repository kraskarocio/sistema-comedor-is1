/* eslint-disable @typescript-eslint/no-explicit-any */
import LockResetIcon from '@mui/icons-material/LockReset';
import { Avatar, Button, Container, Paper, TextField, Typography, Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useState } from 'react';
import { usePasswordResetRequest } from '@/services/forgotPasswordService.ts';
import { CommonLayout } from '@/components/CommonLayout/CommonLayout';

export function ForgotPasswordScreen() {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState('');

  const passwordResetMutation = usePasswordResetRequest();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await passwordResetMutation.mutateAsync({ email });
      setMensaje('Check your email to reset your password');
    } catch (err: any) {
      setMensaje(err.message);
    }
  };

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
            Reset your password
          </Typography>
          <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary, mb: 3 }}>
            Enter your email to receive the reset link
          </Typography>

          <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ bgcolor: theme.palette.turquoise.main, '&:hover': { bgcolor: theme.palette.turquoise.dark } }}
            >
              Send reset link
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

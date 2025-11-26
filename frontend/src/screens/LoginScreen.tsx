import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Avatar, Box, Container, Link, Paper, Typography } from '@mui/material';

import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { LoginForm } from '@/components/LoginForm/LoginForm';
import { theme } from '@/config/theme';
import { useEffect } from 'react';
import useApi from '@/hooks/useApi';

export const LoginScreen = () => {
  console.log('LoginScreen render');
  const { callApi } = useApi();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) return;

    (async () => {
      try {
        const res = await callApi({
          method: 'POST',
          endpoint: '/activation',
          body: { token }
        });

        if (res.ok) {
          params.delete('token');
          const newSearch = params.toString();
          const newUrl = window.location.pathname + (newSearch ? `?${newSearch}` : '');
          window.history.replaceState({}, '', newUrl);
        } else {
          const text = await res.text();
          console.error('Activation failed:', text);
        }
      } catch (err) {
        console.error('Activation request error:', err);
      }
    })();
  }, [callApi]);

  return (
    <CommonLayout>
      <Container component="main" maxWidth="xs">
        <Paper
          elevation={6}
          sx={{
            p: 4,
            borderRadius: 4,
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
          }}
        >
          <Avatar
            sx={{
              m: '0 auto 1rem',
              bgcolor: theme.palette.turquoise.main,
              width: 56,
              height: 56,
            }}
          >
            <LockOutlinedIcon fontSize="medium" />
          </Avatar>

          <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.dark }}>
            Welcome back!
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{
              color: theme.palette.text.secondary,
              mb: 3,
            }}
          >
            Sign in to continue
          </Typography>

          <LoginForm />
          <Box mb={1}>
            <Link
              href="/forgot-password"
              sx={{
                color: theme.palette.turquoise.main,
                textDecoration: 'none',
              }}
            >
              Forgot your password?
            </Link>
          </Box>
          <Box display="flex" justifyContent="center" gap="4px">
            <Typography color="text.secondary">Don't have an account?</Typography>
            <Typography color={theme.palette.turquoise.main} fontWeight="bold">
              <Link
                href="/signup"
                style={{
                  color: theme.palette.turquoise.main,
                  textDecoration: 'none',
                }}
              >
                Sign Up
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </CommonLayout>
  );
};

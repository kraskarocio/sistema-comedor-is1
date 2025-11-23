import { Container, Paper, Typography } from '@mui/material';

import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { theme } from '@/config/theme';
import { SignupForm } from '@/components/SignupForm/SignupForm';

export const SignupScreen = () => {
  return (
    <CommonLayout>
      <Container maxWidth="sm" style={{ padding: '2rem 0' }}>
        <Paper
          elevation={6}
          sx={{
            p: 4,
            borderRadius: 4,
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
          }}
        >
          <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.dark }}>
            Create Account
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{
              color: theme.palette.text.secondary,
              mb: 3,
            }}
          >
            Please enter your details
          </Typography>
          <SignupForm />
        </Paper>
      </Container>
    </CommonLayout>
  );
};

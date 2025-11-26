import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Avatar, Box, Container, Paper, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Link } from 'wouter';

import { useAppForm } from '@/config/use-app-form';
import { LoginRequest, LoginRequestSchema } from '@/models/Login';

type Props = {
  onSubmit: (value: LoginRequest) => void;
  submitError: Error | null;
};

export function Login({ onSubmit, submitError }: Props) {
  const theme = useTheme();

  const formData = useAppForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onChange: LoginRequestSchema,
    },
    onSubmit: async ({ value }) => onSubmit(value),
  });

  return (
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

        <formData.AppForm>
          <formData.FormContainer extraError={submitError}>
            <formData.AppField
              name="email"
              children={(field) => <field.TextField label="Email" testId="email-input" />}
            />

            <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
              <Link
                href="/forgot-password"
                style={{
                  color: theme.palette.turquoise.main,
                  textDecoration: 'none',
                }}
              >
                Did you forget your password?
              </Link>
          </formData.FormContainer>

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
        </formData.AppForm>
      </Paper>
    </Container>
  );
}

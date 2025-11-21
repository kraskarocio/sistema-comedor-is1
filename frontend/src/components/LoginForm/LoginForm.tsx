import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Link } from 'wouter';

import { useAppForm } from '@/config/use-app-form';
import { LoginRequestSchema } from '@/models/Login';
import { useLogin } from '@/services/UserServices';

export function LoginForm() {
  const { mutate: onSubmit, error } = useLogin();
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
    <formData.AppForm>
      <formData.FormContainer extraError={error} submitLabel="Login">
        <formData.AppField name="email" children={(field) => <field.TextField label="Email" testId="email-input" />} />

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
  );
}

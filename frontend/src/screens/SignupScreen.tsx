import { Box, Container, MenuItem, Paper, TextField, Typography } from '@mui/material';

import { GenderOption, genderOptions } from '@/common/constants';
import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { commonFieldSx } from '@/components/form-components/InputFields/inputFields.styles';
import { theme } from '@/config/theme';
import { useAppForm } from '@/config/use-app-form';
import { SignupRequestSchema } from '@/models/Login';
import { useSignup } from '@/services/UserServices';

export const SignupScreen = () => {
  const { mutate, error } = useSignup();

  const formData = useAppForm({
    defaultValues: {
      imageUrl: '',
      username: '',
      name: '',
      surname: '',
      email: '',
      password: '',
      age: 0,
      gender: '',
      address: '',
      role: 'ROLE_USER',
    },
    validators: {
      onChange: SignupRequestSchema,
    },
    onSubmit: async ({ value }) => {
      const parsedValue = SignupRequestSchema.parse(value);
      mutate(parsedValue);
    },
  });
  console.log(theme.palette.turquoise);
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

          <formData.AppForm>
            <formData.FormContainer extraError={error}>
              <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
                <formData.AppField
                  name="imageUrl"
                  children={(field) => (
                    <field.ImageField screen="SIGN_UP" label="Upload photo (optional)" testId="photo-input" />
                  )}
                />

                <formData.AppField
                  name="name"
                  children={(field) => <field.TextField label="Name" testId="name-input" />}
                />
                <formData.AppField
                  name="surname"
                  children={(field) => <field.TextField label="Surname" testId="surname-input" />}
                />
                <formData.AppField
                  name="username"
                  children={(field) => <field.TextField label="Username" testId="username-input" />}
                />
                <formData.AppField
                  name="email"
                  children={(field) => <field.TextField label="Email" testId="email-input" />}
                />
                <formData.AppField
                  name="age"
                  children={(field) => <field.NumberField label="Age" testId="age-input" />}
                />

                <formData.AppField
                  name="gender"
                  children={(field) => (
                    <TextField
                      label="Gender"
                      select
                      value={field.state.value || ''}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      error={field.state.meta.errors?.length > 0}
                      helperText={field.state.meta.errors?.[0]?.message ?? ''}
                      fullWidth
                      data-testid="gender-input"
                      sx={commonFieldSx}
                      style={{ textAlign: 'left' }}
                    >
                      {genderOptions.map(({ label, value }: GenderOption) => (
                        <MenuItem key={value} value={value}>
                          {label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <formData.AppField
                  name="address"
                  children={(field) => <field.TextField label="Address" testId="address-input" />}
                />

                <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
              </Box>
            </formData.FormContainer>
          </formData.AppForm>
        </Paper>
      </Container>
    </CommonLayout>
  );
};

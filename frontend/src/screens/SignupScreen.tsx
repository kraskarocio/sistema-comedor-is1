import { Box, MenuItem, TextField, Typography } from '@mui/material';

import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { useAppForm } from '@/config/use-app-form';
import { SignupRequestSchema } from '@/models/Login';
import { useSignup } from '@/services/UserServices';

import { CardBox, CommonBox } from './Styles';

export const SignupScreen = () => {
  const { mutate, error } = useSignup();

  const formData = useAppForm({
    defaultValues: {
      image: '',
      username: '',
      nombre: '',
      apellido: '',
      email: '',
      password: '',
      edad: '',
      genero: '',
      domicilio: '',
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

  return (
    <CommonLayout>
      <CommonBox style={{ padding: '2rem 0' }}>
        <CardBox>
          <Typography style={{ color: 'black' }} fontWeight="bold" variant="h3">
            Sign Up
          </Typography>
          <Typography style={{ color: 'grey' }} variant="h6">
            Please, enter your details
          </Typography>
          <formData.AppForm>
            <formData.FormContainer extraError={error}>
              <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
                <formData.AppField
                  name="image"
                  children={(field) => (
                    <field.ImageField screen="SIGN_UP" label="Upload photo (optional)" testId="photo-input" />
                  )}
                />
              </Box>

              <formData.AppField
                name="nombre"
                children={(field) => <field.TextField label="Name" testId="name-input" />}
              />
              <formData.AppField
                name="apellido"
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
                name="edad"
                children={(field) => <field.NumberField label="Age" testId="age-input" />}
              />

              <formData.AppField
                name="genero"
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
                  >
                    <MenuItem value="">Select</MenuItem>
                    <MenuItem value="masculino">Male</MenuItem>
                    <MenuItem value="femenino">Female</MenuItem>
                    <MenuItem value="otro">Other</MenuItem>
                    <MenuItem value="prefiero_no_decir">I prefer not to say</MenuItem>
                  </TextField>
                )}
              />
              <formData.AppField
                name="domicilio"
                children={(field) => <field.TextField label="Address" testId="address-input" />}
              />

              <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
            </formData.FormContainer>
          </formData.AppForm>
        </CardBox>
      </CommonBox>
    </CommonLayout>
  );
};

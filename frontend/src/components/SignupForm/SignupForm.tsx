import { Box, MenuItem, TextField } from '@mui/material';

import { GenderOption, genderOptions, UserRole } from '@/common/constants';
import { useAppForm } from '@/config/use-app-form';
import { UserCreateSchema } from '@/models/User';
import { useUserCreate } from '@/services/UserServices';

import { commonFieldSx } from '../form-components/InputFields/inputFields.styles';

/* TODO: para deletear */
export const SignupForm = () => {
  const { mutate, error } = useUserCreate();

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
      role: UserRole.USER as string,
    },
    validators: {
      onChange: UserCreateSchema,
    },
    onSubmit: async ({ value }) => {
      const parsedValue = UserCreateSchema.parse(value);
      mutate(parsedValue);
    },
  });

  return (
    <formData.AppForm>
      <formData.FormContainer extraError={error}>
        <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
          <formData.AppField
            name="imageUrl"
            children={(field) => (
              <field.ImageField screen="SIGN_UP" label="Upload photo (optional)" testId="photo-input" />
            )}
          />

          <formData.AppField name="name" children={(field) => <field.TextField label="Name" testId="name-input" />} />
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
          <formData.AppField name="age" children={(field) => <field.NumberField label="Age" testId="age-input" />} />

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
  );
};

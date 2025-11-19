import { Box, MenuItem, TextField } from '@mui/material';
import { forwardRef, useImperativeHandle } from 'react';

import { FormRef, GenderOption, genderOptions } from '@/common/constants';
import { useAppForm } from '@/config/use-app-form';
import { EmployeeCreate, EmployeeCreateSchema, EmployeeUpdate, EmployeeUpdateSchema } from '@/models/Employee';

import { commonFieldSx } from '../form-components/InputFields/inputFields.styles';

type EmployeeFormProps =
  | {
      mode: 'create';
      onSubmit: (value: EmployeeCreate) => void;
      submitError: Error | null;
      initialData?: Partial<EmployeeCreate>;
    }
  | {
      mode: 'edit';
      onSubmit: (value: EmployeeUpdate) => void;
      submitError: Error | null;
      initialData: EmployeeUpdate;
    };

const FormEmployee = forwardRef<FormRef, EmployeeFormProps>(({ mode, onSubmit, submitError, initialData }, ref) => {
  const formData = useAppForm({
    defaultValues: {
      name: initialData?.name ?? '',
      surname: initialData?.surname ?? '',
      username: initialData?.username ?? '',
      email: initialData?.email ?? '',
      ...(mode === 'create' && {
        password: '',
      }),
      age: initialData?.age ?? 0,
      imageUrl: initialData?.imageUrl ?? '',
      gender: initialData?.gender ?? '',
      address: initialData?.address ?? '',
      role: 'ROLE_EMPLOYEE',
    },
    validators: {
      onChange: mode === 'create' ? EmployeeCreateSchema : EmployeeUpdateSchema,
    },
    onSubmit: async ({ value }) => {
      if (mode === 'edit') {
        onSubmit({ ...value, id: initialData.id } as EmployeeUpdate);
      } else {
        onSubmit(value as EmployeeCreate);
      }
    },
  });

  useImperativeHandle(ref, () => ({
    reset: () => formData.reset(),
  }));

  return (
    <Box>
      <formData.AppForm>
        <formData.FormContainer extraError={submitError}>
          <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
            <formData.AppField
              name="imageUrl"
              children={(field) => (
                <field.ImageField screen="SIGN_UP" label="Upload photo (optional)" testId="photo-input" />
              )}
            />
          </Box>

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

          {mode === 'create' && (
            <formData.AppField name="password" children={(field) => <field.PasswordField label="Password" />} />
          )}
        </formData.FormContainer>
      </formData.AppForm>
    </Box>
  );
});

export default FormEmployee;

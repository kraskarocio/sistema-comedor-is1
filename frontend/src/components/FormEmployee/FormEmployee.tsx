import { Box, MenuItem, TextField, Typography } from '@mui/material';
import { forwardRef, useImperativeHandle } from 'react';

import { FormRef, GenderOption, genderOptions } from '@/common/constants';
import { useAppForm } from '@/config/use-app-form';
import { EmployeeCreate, EmployeeCreateSchema, EmployeeUpdate, EmployeeUpdateSchema } from '@/models/Employee';

type EmployeeFormProps =
  | {
      mode: 'create';
      title: string;
      onSubmit: (value: EmployeeCreate) => void;
      submitError: Error | null;
      initialData?: Partial<EmployeeCreate>;
    }
  | {
      mode: 'edit';
      title: string;
      onSubmit: (value: EmployeeUpdate) => void;
      submitError: Error | null;
      initialData: EmployeeUpdate;
    };

const FormEmployee = forwardRef<FormRef, EmployeeFormProps>(
  ({ title, mode, onSubmit, submitError, initialData }, ref) => {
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
        image: initialData?.image ?? '',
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
      <>
        <Typography fontWeight="bold" variant="h3">
          {title}
        </Typography>
        <Typography style={{ color: 'grey' }} variant="h6">
          Please, complete this form
        </Typography>
        <formData.AppForm>
          <formData.FormContainer extraError={submitError}>
            <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
              <formData.AppField
                name="image"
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
      </>
    );
  },
);

export default FormEmployee;

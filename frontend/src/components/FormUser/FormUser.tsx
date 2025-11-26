import { Box, MenuItem, TextField } from '@mui/material';
import { forwardRef, useImperativeHandle } from 'react';

import { FormRef, GenderOption, UserRole, genderOptions } from '@/common/constants';
import { useAppForm } from '@/config/use-app-form';
import { UserCreate, UserCreateSchema, UserUpdate, UserUpdateSchema } from '@/models/User';

import { commonFieldSx } from '../form-components/InputFields/inputFields.styles';

type UserFormProps =
  | {
      mode: 'create';
      onSubmit: (value: UserCreate) => void;
      submitError: Error | null;
      initialData?: Partial<UserCreate>;
      role: UserRole;
      isLoading?: boolean;
      submitLabel?: string;
    }
  | {
      mode: 'edit';
      onSubmit: (value: UserUpdate) => void;
      submitError: Error | null;
      initialData: UserUpdate;
      role: UserRole;
      isLoading?: boolean;
      submitLabel?: string;
    };

const FormUser = forwardRef<FormRef, UserFormProps>(
  ({ mode, onSubmit, initialData, role, submitLabel, isLoading }, ref) => {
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
        role: role as string,
      },
      validators: {
        onChange: mode === 'create' ? UserCreateSchema : UserUpdateSchema,
      },
      onSubmit: async ({ value }) => {
        if (mode === 'edit') {
          onSubmit({ ...value, id: initialData.id } as UserUpdate);
        } else {
          onSubmit(value as UserCreate);
        }
      },
    });

    useImperativeHandle(ref, () => ({
      reset: () => formData.reset(),
    }));

    return (
      <Box>
        <formData.AppForm>
          <formData.FormContainer submitLabel={submitLabel} isLoading={isLoading}>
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
  },
);

export default FormUser;

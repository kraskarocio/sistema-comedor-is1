import { Typography } from '@mui/material';
import { forwardRef, useImperativeHandle } from 'react';

import { FormRef } from '@/common/constants';
import { useAppForm } from '@/config/use-app-form';
import { EmployeeCreate, EmployeeCreateSchema, EmployeeUpdate } from '@/models/Employee';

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
        email: initialData?.email ?? '',
        password: initialData?.password ?? '',
        role: 'ROLE_EMPLOYEE',
      },
      validators: {
        onChange: EmployeeCreateSchema,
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
            <formData.AppField name="name">
              {(field) => <field.TextField label="Name" testId="name-input" />}
            </formData.AppField>
            <formData.AppField name="surname">
              {(field) => <field.TextField label="Surname" testId="surname-input" />}
            </formData.AppField>
            <formData.AppField name="email">
              {(field) => <field.TextField label="Email" testId="email-input" />}
            </formData.AppField>
            <formData.AppField name="password">{(field) => <field.PasswordField label="Password" />}</formData.AppField>
          </formData.FormContainer>
        </formData.AppForm>
      </>
    );
  },
);

export default FormEmployee;

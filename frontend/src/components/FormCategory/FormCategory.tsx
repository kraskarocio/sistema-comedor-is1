import { Box } from '@mui/material';
import { forwardRef, useImperativeHandle } from 'react';

import { FormRef } from '@/common/constants';
import { useAppForm } from '@/config/use-app-form';
import { CategoryCreate, CategoryCreateSchema, CategoryFormInitial, CategoryUpdate } from '@/models/Category';

type FormCategoryProps =
  | {
      mode: 'create';
      title?: string;
      onSubmit: (value: CategoryCreate) => void;
      submitError?: Error | null;
      initialData?: Partial<CategoryCreate>;
    }
  | {
      mode: 'edit';
      title?: string;
      onSubmit: (value: CategoryUpdate) => void;
      submitError?: Error | null;
      initialData: CategoryFormInitial;
    };

export const FormCategory = forwardRef<FormRef, FormCategoryProps>(
  ({ mode, onSubmit, submitError, initialData }, ref) => {
    const formData = useAppForm({
      defaultValues: {
        name: initialData?.name ?? '',
      },
      validators: {
        onSubmit: CategoryCreateSchema,
      },
      onSubmit: async ({ value }) => {
        if (mode === 'edit') {
          onSubmit({ ...value, id: initialData.id });
        } else {
          onSubmit(value as CategoryCreate);
        }
      },
    });

    useImperativeHandle(ref, () => ({
      reset: () => {
        formData.reset();
      },
    }));

    return (
      <Box>
        <formData.AppForm>
          <formData.FormContainer extraError={submitError}>
            <formData.AppField name="name" children={(field) => <field.TextField label="Name" testId="name-input" />} />
          </formData.FormContainer>
        </formData.AppForm>
      </Box>
    );
  },
);

import { Typography } from '@mui/material';
import { forwardRef, useImperativeHandle } from 'react';

import { FormRef } from '@/common/constants';
import { useAppForm } from '@/config/use-app-form';
import { IngredientCreate, IngredientCreateSchema, IngredientUpdate } from '@/models/Ingredients';

type IngredientFormProps =
  | {
      mode: 'create';
      title: string;
      onSubmit: (value: IngredientCreate) => void;
      submitError: Error | null;
      initialData?: Partial<IngredientCreate>;
    }
  | {
      mode: 'edit';
      title: string;
      onSubmit: (value: IngredientUpdate) => void;
      submitError: Error | null;
      initialData: IngredientUpdate;
    };

const IngredientForm = forwardRef<FormRef, IngredientFormProps>(
  ({ title, mode, onSubmit, submitError, initialData }, ref) => {
    const formData = useAppForm({
      defaultValues: {
        name: initialData?.name ?? '',
        stock: mode === 'edit' ? initialData.stock : '',
      },
      validators: {
        onChange: IngredientCreateSchema,
      },
      onSubmit: async ({ value }) => {
        if (mode === 'edit') {
          onSubmit({ ...value, id: initialData.id } as IngredientUpdate);
        } else {
          onSubmit(value as IngredientCreate);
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
            <formData.AppField name="stock">
              {(field) => <field.NumberField label="Stock" testId="stock-input" />}
            </formData.AppField>
          </formData.FormContainer>
        </formData.AppForm>
      </>
    );
  },
);

export default IngredientForm;

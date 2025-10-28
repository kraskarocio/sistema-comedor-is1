import { Typography } from '@mui/material';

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

export default function IngredientForm({ title, mode, onSubmit, submitError, initialData }: IngredientFormProps) {
  const formData = useAppForm({
    defaultValues: {
      name: initialData?.name ?? '',
      stock: mode === 'edit' ? initialData.stock : undefined,
    },
    validators: {
      onChange: IngredientCreateSchema,
    },
    onSubmit: async ({ value }) => {
      if (mode === 'edit') {
        onSubmit({ ...value, id: initialData.id });
      } else {
        onSubmit(value as IngredientCreate);
      }
    },
  });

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
          <formData.AppField name="name" children={(field) => <field.TextField label="Name" testId="name-input" />} />
          <formData.AppField
            name="stock"
            children={(field) => <field.NumberField label="Stock" testId="stock-input" />}
          />
        </formData.FormContainer>
      </formData.AppForm>
    </>
  );
}

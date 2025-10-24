import { Paper, Typography } from '@mui/material';

import { useAppForm } from '@/config/use-app-form';
import { IngredientCreate, IngredientCreateSchema } from '@/models/Ingredients';

type IngredientFormProps = {
  title: string;
  onSubmit: (value: IngredientCreate) => void;
  submitError: Error | null;
  initialData?: Partial<IngredientCreate>;
};

export default function IngredientForm({ title, onSubmit, submitError, initialData }: IngredientFormProps) {
  const formData = useAppForm({
    defaultValues: {
      name: initialData?.name ?? '',
      stock: initialData?.stock ?? 0,
    },
    validators: {
      onChange: IngredientCreateSchema,
    },
    onSubmit: async ({ value }) => onSubmit(value),
  });

  return (
    <Paper elevation={2} sx={{ p: 3, maxWidth: 720, mx: 'auto' }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        {title}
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
    </Paper>
  );
}

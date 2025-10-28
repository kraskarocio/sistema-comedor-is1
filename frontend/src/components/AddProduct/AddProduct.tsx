import { Box, MenuItem, TextField, Typography } from '@mui/material';

import { useAppForm } from '@/config/use-app-form';
import { AddProductRequest, AddProductRequestSchema } from '@/models/ProductsAdmin';

type Props = {
  onSubmit: (value: AddProductRequest) => void;
  submitError: Error | null;
};

export const AddProduct = ({ onSubmit, submitError }: Props) => {
  const formData = useAppForm({
    defaultValues: {
      name: '',
      description: '',
      image_url: '',
      price: '',
      ingredients: '',
    },

    validators: {
      onChange: AddProductRequestSchema,
    },
    onSubmit: async ({ value }) => onSubmit(value),
  });

  return (
    <>
      <Typography style={{ color: 'black' }} fontWeight="bold" variant="h3">
        Add Products
      </Typography>
      <Typography style={{ color: 'grey' }} variant="h6">
        Please, complete this form
      </Typography>

      <formData.AppForm>
        <formData.FormContainer extraError={submitError}>
          <formData.AppField name="name" children={(field) => <field.TextField label="Name" testId="name-input" />} />

          <formData.AppField
            name="description"
            children={(field) => <field.TextField label="Description" testId="description-input" />}
          />

          <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
            <formData.AppField
              name="image_url"
              children={(field) => <field.ImageField label="Upload photo" testId="photo-input" />}
            />
          </Box>

          <formData.AppField
            name="price"
            children={(field) => <field.TextField label="Price" testId="email-input" />}
          />

          <formData.AppField
            name="ingredients"
            children={(field) => (
              <TextField
                label="Ingredients"
                select
                value={field.state.value || ''}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                error={field.state.meta.errors?.length > 0}
                helperText={field.state.meta.errors?.[0]?.message ?? ''}
                fullWidth
                data-testid="gender-input"
              >
                <MenuItem value="">Ingredient 1</MenuItem>
                <MenuItem value="masculino">Ingredient 2</MenuItem>
              </TextField>
            )}
          />
        </formData.FormContainer>
      </formData.AppForm>
    </>
  );
};

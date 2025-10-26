import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import RemoveIcon from '@mui/icons-material/Remove';
import { Box, Button, Grid, IconButton, List, ListItem, MenuItem, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import { useAppForm } from '@/config/use-app-form';
import { IngredientForProduct, ProductCreate, ProductCreateSchema, ProductUpdate } from '@/models/Product';
import { useAllIngredients } from '@/services/IngredientService';

type FormProductProps =
  | {
      mode: 'create';
      title: string;
      onSubmit: (value: ProductCreate) => void;
      submitError: Error | null;
      initialData?: Partial<ProductCreate>;
    }
  | {
      mode: 'edit';
      title: string;
      onSubmit: (value: ProductUpdate) => void;
      submitError: Error | null;
      initialData: ProductUpdate;
    };

export const FormProduct = ({ title, mode, onSubmit, submitError, initialData }: FormProductProps) => {
  const [selectedIngredient, setSelectedIngredient] = useState<string>('');
  const [ingredients, setIngredients] = useState<IngredientForProduct[]>(initialData?.ingredients ?? []);

  const { data: availableIngredients = [], isLoading } = useAllIngredients();

  const formData = useAppForm({
    defaultValues: {
      name: initialData?.name ?? '',
      description: initialData?.description ?? '',
      urlImage: initialData?.urlImage ?? '',
      price: initialData?.price ?? 0,
      ingredients: initialData?.ingredients ?? [],
    },
    validators: {
      onChange: ProductCreateSchema,
    },
    onSubmit: async ({ value }) => {
      if (mode === 'edit') {
        onSubmit({ ...value, id: initialData.id });
      } else {
        onSubmit(value);
      }
    },
  });

  useEffect(() => {
    if (ingredients.length === 0) return;

    formData.setFieldValue(
      'ingredients',
      ingredients.map((i) => ({
        ingredientId: i.ingredientId,
        ingredientName: i.ingredientName ?? 'Name default',
        quantity: i.quantity,
      })),
    );
  }, [ingredients, formData]);

  const handleAddIngredient = () => {
    const selectedIngredientObject = JSON.parse(selectedIngredient);
    if (selectedIngredientObject && !ingredients.find((i) => i.ingredientId === selectedIngredientObject.id)) {
      setIngredients([
        ...ingredients,
        { ...selectedIngredientObject, name: selectedIngredientObject.name, quantity: 1 },
      ]);
    }
  };

  const handleQuantityChange = (name: string, delta: number) => {
    setIngredients((prev) =>
      prev.map((i) => (i.ingredientName === name ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i)),
    );
  };

  const handleRemove = (name: string) => {
    setIngredients((prev) => prev.filter((i) => i.ingredientName !== name));
  };

  const handleChangeDropdownOption = (value: string) => {
    setSelectedIngredient(value);
  };

  return (
    <>
      <Typography style={{ color: 'black' }} fontWeight="bold" variant="h3">
        {title}
      </Typography>
      <Typography style={{ color: 'grey' }} variant="h6">
        Please, complete this form
      </Typography>

      <formData.AppForm>
        <formData.FormContainer extraError={submitError}>
          <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
            <formData.AppField
              name="urlImage"
              children={(field) => (
                <field.ImageField
                  screen="ADD_PRODUCT"
                  label="Upload photo"
                  testId="photo-input"
                  fallbackIcon={<FastfoodIcon fontSize="large" sx={{ color: '#aaa' }} />}
                />
              )}
            />
          </Box>

          <formData.AppField name="name" children={(field) => <field.TextField label="Name" testId="name-input" />} />

          <formData.AppField
            name="description"
            children={(field) => <field.TextField label="Description" testId="description-input" />}
          />

          <formData.AppField
            name="price"
            children={(field) => <field.PriceField label="Price" testId="price-input" />}
          />

          <Grid container spacing={2} data-testid="gridAddIngredient">
            <Grid size={{ xs: 8, md: 10 }}>
              <formData.AppField
                name="ingredients"
                children={(field) => (
                  <TextField
                    label="Ingredients"
                    select
                    value={selectedIngredient}
                    onChange={(e) => handleChangeDropdownOption(e.target.value)}
                    fullWidth
                    data-testid="ingredients-input"
                    onBlur={field.handleBlur}
                    error={field.state.meta.errors?.length > 0}
                    helperText={field.state.meta.errors?.[0]?.message ?? ''}
                  >
                    {isLoading && <MenuItem disabled>Cargando ingredientes...</MenuItem>}
                    {availableIngredients.map((ing) => (
                      <MenuItem key={ing.id} value={JSON.stringify(ing)}>
                        {ing.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid size={{ xs: 4, md: 2 }}>
              <Button
                fullWidth
                variant="contained"
                sx={{ height: '100%', backgroundColor: '#29c4b5' }}
                onClick={handleAddIngredient}
              >
                Add
              </Button>
            </Grid>
          </Grid>

          <List>
            {ingredients.map(({ ingredientName, quantity }) => (
              <ListItem key={ingredientName} style={{ borderBottom: '1px solid #d6d6d6ff' }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                  <Box display="flex" justifyContent={'normal'} gap={'1rem'} alignItems={'center'}>
                    <IconButton onClick={() => handleRemove(ingredientName || '')}>
                      <DeleteIcon />
                    </IconButton>
                    <Typography variant="h6" style={{ color: 'black' }}>
                      {ingredientName}
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: 1,
                        overflow: 'hidden',
                        border: '1px solid #ccc',
                      }}
                    >
                      <IconButton
                        onClick={() => handleQuantityChange(ingredientName || '', -1)}
                        sx={{
                          backgroundColor: 'turquoise',
                          color: 'white',
                          borderRadius: 0,
                          '&:hover': {
                            backgroundColor: '#29c4b5',
                          },
                        }}
                      >
                        <RemoveIcon />
                      </IconButton>

                      <Box
                        sx={{
                          px: 2,
                          py: 1,
                          backgroundColor: 'white',
                          minWidth: 40,
                          textAlign: 'center',
                        }}
                      >
                        <Typography variant="body1" color="black">
                          {quantity}
                        </Typography>
                      </Box>

                      <IconButton
                        onClick={() => handleQuantityChange(ingredientName || '', 1)}
                        sx={{
                          backgroundColor: 'turquoise',
                          color: 'white',
                          borderRadius: 0,
                          '&:hover': {
                            backgroundColor: '#29c4b5',
                          },
                        }}
                      >
                        <AddIcon />
                      </IconButton>
                    </Box>
                  </Box>
                </Box>
              </ListItem>
            ))}
          </List>
        </formData.FormContainer>
      </formData.AppForm>
    </>
  );
};

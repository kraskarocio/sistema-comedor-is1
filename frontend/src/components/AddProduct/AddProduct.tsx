import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import RemoveIcon from '@mui/icons-material/Remove';
import { Box, Button, Grid, IconButton, List, ListItem, MenuItem, TextField, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';

import { useAppForm } from '@/config/use-app-form';
import { Ingredient } from '@/models/Ingredients';
import { AddProductRequest, AddProductRequestSchema } from '@/models/ProductsAdmin';

import ingredients_admin_mock from '../../mocks/ingredients_admin.json';

type Props = {
  onSubmit: (value: AddProductRequest) => void;
  submitError: Error | null;
};

type IngredientProps = {
  name: string;
  quantity: number;
  id: number;
};

export const AddProduct = ({ onSubmit, submitError }: Props) => {
  const [selectedIngredient, setSelectedIngredient] = useState<string>('');
  const [ingredients, setIngredients] = useState<IngredientProps[]>([]);
  const didMount = useRef(false);

  const formData = useAppForm({
    defaultValues: {
      name: '',
      description: '',
      image_url: '',
      price: '',
      ingredients: [] as AddProductRequest['ingredients'],
    },
    validators: {
      onChange: AddProductRequestSchema,
    },
    onSubmit: async ({ value }) => onSubmit(value),
  });

  useEffect(() => {
    if (didMount.current) {
      formData.setFieldValue('ingredients', ingredients);
    } else {
      didMount.current = true;
    }
  }, [ingredients]);

  const handleAddIngredient = () => {
    const selectedIngredientObject = JSON.parse(selectedIngredient);
    if (selectedIngredientObject && !ingredients.find((i) => i.id === selectedIngredientObject.id)) {
      setIngredients([
        ...ingredients,
        { ...selectedIngredientObject, name: selectedIngredientObject.name, quantity: 1 },
      ]);
    }
  };

  const handleQuantityChange = (name: string, delta: number) => {
    setIngredients((prev) =>
      prev.map((i) => (i.name === name ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i)),
    );
  };

  const handleRemove = (name: string) => {
    setIngredients((prev) => prev.filter((i) => i.name !== name));
  };

  const handleChangeDropdownOption = (value: any) => {
    setSelectedIngredient(value);
  };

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

          <formData.AppField
            name="price"
            children={(field) => <field.TextField label="Price" testId="email-input" />}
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
                    {ingredients_admin_mock.map((ing: Ingredient) => (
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
            {ingredients.map(({ name, quantity }) => (
              <ListItem key={name} style={{ borderBottom: '1px solid #d6d6d6ff' }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                  <Box display="flex" justifyContent={'normal'} gap={'1rem'} alignItems={'center'}>
                    <IconButton onClick={() => handleRemove(name)}>
                      <DeleteIcon />
                    </IconButton>
                    <Typography variant="h6" style={{ color: 'black' }}>
                      {name}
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
                        onClick={() => handleQuantityChange(name, -1)}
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
                        onClick={() => handleQuantityChange(name, 1)}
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

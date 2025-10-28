import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import RemoveIcon from '@mui/icons-material/Remove';
import { Box, Button, Grid, IconButton, List, ListItem, MenuItem, TextField, Typography } from '@mui/material';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

import { FormRef } from '@/common/constants';
import { useAppForm } from '@/config/use-app-form';
import { ComboCreate, ComboCreateSchema, ComboProduct, ComboUpdate } from '@/models/Combo';
import { useAllProducts } from '@/services/ProductServices';

type FormComboProps =
  | {
      mode: 'create';
      title: string;
      onSubmit: (value: ComboCreate) => void;
      submitError: Error | null;
      initialData?: Partial<ComboCreate>;
    }
  | {
      mode: 'edit';
      title: string;
      onSubmit: (value: ComboUpdate) => void;
      submitError: Error | null;
      initialData: ComboUpdate;
    };

export const FormCombo = forwardRef<FormRef, FormComboProps>(
  ({ title, mode, onSubmit, submitError, initialData }, ref) => {
    const [selectedProduct, setSelectedProduct] = useState<string>('');
    const [products, setProducts] = useState<ComboProduct[]>(initialData?.products ?? []);
    const { data: availableProducts = [], isLoading } = useAllProducts();

    const formData = useAppForm({
      defaultValues: {
        name: initialData?.name ?? '',
        description: initialData?.description ?? '',
        urlImage: initialData?.urlImage ?? '',
        price: initialData?.price ?? 0,
        products: initialData?.products ?? [],
      },
      validators: {
        onChange: ComboCreateSchema,
      },
      onSubmit: async ({ value }) => {
        if (mode === 'edit') {
          onSubmit({ ...value, id: initialData.id });
        } else {
          onSubmit(value);
        }
      },
    });

    useImperativeHandle(ref, () => ({
      reset: () => formData.reset(),
    }));

    useEffect(() => {
      if (products.length === 0) return;

      formData.setFieldValue(
        'products',
        products.map((p) => ({
          productId: p.productId,
          productName: p.productName ?? 'Default name',
          quantity: p.quantity,
        })),
      );
    }, [products, formData]);

    const handleAddProduct = () => {
      const selectedProductObject = JSON.parse(selectedProduct);
      if (selectedProductObject && !products.find((p) => p.productId === selectedProductObject.id)) {
        setProducts([...products, { ...selectedProductObject, productName: selectedProductObject.name, quantity: 1 }]);
      }
    };

    const handleQuantityChange = (name: string, delta: number) => {
      setProducts((prev) =>
        prev.map((p) => (p.productName === name ? { ...p, quantity: Math.max(1, p.quantity + delta) } : p)),
      );
    };

    const handleRemove = (name: string) => {
      setProducts((prev) => prev.filter((p) => p.productName !== name));
    };

    const handleChangeDropdownOption = (value: string) => {
      setSelectedProduct(value);
    };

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
                name="urlImage"
                children={(field) => (
                  <field.ImageField
                    screen="ADD_COMBO"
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

            <Grid container spacing={2} data-testid="gridAddProduct">
              <Grid size={{ xs: 8, md: 10 }}>
                <formData.AppField
                  name="products"
                  children={(field) => (
                    <TextField
                      label="Products"
                      select
                      value={selectedProduct}
                      onChange={(e) => handleChangeDropdownOption(e.target.value)}
                      fullWidth
                      data-testid="products-input"
                      onBlur={field.handleBlur}
                      error={field.state.meta.errors?.length > 0}
                      helperText={field.state.meta.errors?.[0]?.message ?? ''}
                    >
                      {isLoading && <MenuItem disabled>Cargando productos...</MenuItem>}
                      {availableProducts.map((prod) => (
                        <MenuItem key={prod.id} value={JSON.stringify(prod)}>
                          {prod.name}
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
                  onClick={handleAddProduct}
                >
                  Add
                </Button>
              </Grid>
            </Grid>

            <List>
              {products.map(({ productName, quantity }) => (
                <ListItem key={productName} style={{ borderBottom: '1px solid #d6d6d6ff' }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                    <Box display="flex" justifyContent={'normal'} gap={'1rem'} alignItems={'center'}>
                      <IconButton onClick={() => handleRemove(productName || '')}>
                        <DeleteIcon />
                      </IconButton>
                      <Typography variant="h6" style={{ color: 'black' }}>
                        {productName}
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
                          onClick={() => handleQuantityChange(productName || '', -1)}
                          sx={{
                            backgroundColor: 'turquoise',
                            color: 'white',
                            borderRadius: 0,
                            '&:hover': { backgroundColor: '#29c4b5' },
                          }}
                        >
                          <RemoveIcon />
                        </IconButton>
                        <Box sx={{ px: 2, py: 1, backgroundColor: 'white', minWidth: 40, textAlign: 'center' }}>
                          <Typography variant="body1" color="black">
                            {quantity}
                          </Typography>
                        </Box>
                        <IconButton
                          onClick={() => handleQuantityChange(productName || '', 1)}
                          sx={{
                            backgroundColor: 'turquoise',
                            color: 'white',
                            borderRadius: 0,
                            '&:hover': { backgroundColor: '#29c4b5' },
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
  },
);

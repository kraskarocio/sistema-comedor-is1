import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import RemoveIcon from '@mui/icons-material/Remove';
import { Box, Button, Chip, Grid, IconButton, List, ListItem, MenuItem, TextField, Typography } from '@mui/material';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

import { FormRef } from '@/common/constants';
import { useAppForm } from '@/config/use-app-form';
import { ImageUploadField } from '@/components/ImageUploadField/ImageUploadField';
import {
  CategoryForCombo,
  ComboCreate,
  ComboCreateSchema,
  ComboFormInitial,
  ComboUpdate,
  ProductForCombo,
} from '@/models/Combo';
import { useAllCategories } from '@/services/CategoryServices';
import { useAllProducts } from '@/services/ProductServices';

type FormComboProps =
  | {
      mode: 'create';
      title?: string;
      onSubmit: (value: ComboCreate) => void;
      submitError: Error | null;
      initialData?: Partial<ComboCreate>;
    }
  | {
      mode: 'edit';
      title?: string;
      onSubmit: (value: ComboUpdate) => void;
      submitError: Error | null;
      initialData: ComboFormInitial;
    };

export const FormCombo = forwardRef<FormRef, FormComboProps>(({ mode, onSubmit, submitError, initialData }, ref) => {
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [products, setProducts] = useState<ProductForCombo[]>(
    ((mode === 'edit' ? initialData.products : initialData?.products) as ProductForCombo[]) ?? [],
  );

  const { data: availableProducts = [], isLoading } = useAllProducts();

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | ''>('');

  const [categories, setCategories] = useState<CategoryForCombo[]>(
    mode === 'edit' ? (initialData.categories ?? []) : [],
  );

  const { data: availableCategories = [], isLoading: isLoadingCategories } = useAllCategories();

  const formData = useAppForm({
    defaultValues: {
      name: initialData?.name ?? '',
      description: initialData?.description ?? '',
      urlImage: initialData?.urlImage ?? '',
      price: mode === 'edit' ? initialData.price : undefined,
      products: initialData?.products ?? [],
      categoryIds:
        mode === 'edit'
          ? (initialData.categories?.map((c) => c.id) ?? [])
          : ((initialData as Partial<ComboCreate>)?.categoryIds ?? []),
    },
    validators: {
      onSubmit: ComboCreateSchema,
    },
    onSubmit: async ({ value }) => {
      if (mode === 'edit') {
        onSubmit({ ...value, id: initialData.id });
      } else {
        onSubmit(value as ComboCreate);
      }
    },
  });

  useImperativeHandle(ref, () => ({
    reset: () => {
      formData.reset();
      setProducts([]);
      setCategories([]);
      setSelectedProduct('');
      setSelectedCategoryId('');
    },
  }));

  useEffect(() => {
    if (products.length === 0) return;

    formData.setFieldValue(
      'products',
      products.map((p) => ({
        productId: p.productId,
        quantity: p.quantity,
      })),
    );
  }, [products, formData]);

  const handleAddProduct = () => {
    const selectedProductObject = JSON.parse(selectedProduct);
    if (selectedProductObject && !products.find((p) => p.productId === selectedProductObject.id)) {
      setProducts([
        ...products,
        { productId: selectedProductObject.id, productName: selectedProductObject.name, quantity: 1 },
      ]);
    }
  };

  const handleQuantityChange = (id: number, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.productId === id ? { ...p, quantity: Math.max(1, p.quantity + delta) } : p)),
    );
  };

  const handleRemove = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.productId !== id));
  };

  const handleChangeDropdownOption = (value: string) => {
    setSelectedProduct(value);
  };

  const handleAddCategory = () => {
    if (!selectedCategoryId) return;
    const selectedCat = availableCategories.find((c) => c.id === selectedCategoryId);
    if (!selectedCat) return;
    if (!categories.some((c) => c.id === selectedCat.id)) {
      const newCategories = [...categories, selectedCat];
      setCategories(newCategories);
      formData.setFieldValue(
        'categoryIds',
        newCategories.map((c) => c.id),
      );
    }
  };

  const handleChangeCategory = (id: number) => {
    setSelectedCategoryId(id);
  };

  const handleRemoveCategory = (id: number) => {
    const newCategories = categories.filter((c) => c.id !== id);
    setCategories(newCategories);
    formData.setFieldValue(
      'categoryIds',
      newCategories.map((c) => c.id),
    );
  };

  return (
    <Box>
      <formData.AppForm>
        <formData.FormContainer extraError={submitError}>
          <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
            <formData.AppField
              name="urlImage"
              children={() => (
                <ImageUploadField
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
                    {isLoading && <MenuItem disabled>Loading products...</MenuItem>}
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
                sx={{
                  height: '100%',
                  backgroundColor: '#29c4b5',
                }}
                onClick={handleAddProduct}
              >
                Add product
              </Button>
            </Grid>
          </Grid>

          <List>
            {products.map(({ productId, productName, quantity }) => (
              <ListItem key={productName} style={{ borderBottom: '1px solid #d6d6d6ff' }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
                  <Box display="flex" justifyContent={'normal'} gap={'1rem'} alignItems={'center'}>
                    <IconButton onClick={() => handleRemove(productId)}>
                      <DeleteIcon />
                    </IconButton>
                    <Typography variant="h6">{productName}</Typography>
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
                        onClick={() => handleQuantityChange(productId, -1)}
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
                        onClick={() => handleQuantityChange(productId, 1)}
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

          <Grid container spacing={2} data-testid="gridAddCategory">
            <Grid size={{ xs: 8, md: 10 }}>
              <formData.AppField
                name="categoryIds"
                children={(field) => (
                  <TextField
                    label="Categories"
                    select
                    value={selectedCategoryId}
                    onChange={(e) => handleChangeCategory(Number(e.target.value))}
                    fullWidth
                    data-testid="categories-input"
                    onBlur={field.handleBlur}
                    error={field.state.meta.errors?.length > 0}
                    helperText={field.state.meta.errors?.[0]?.message ?? ''}
                  >
                    {isLoadingCategories && <MenuItem disabled>Loading ingredients...</MenuItem>}
                    {availableCategories.map((cat) => (
                      <MenuItem key={cat.id} value={cat.id}>
                        {cat.name}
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
                onClick={handleAddCategory}
              >
                Add Category
              </Button>
            </Grid>
          </Grid>
          <Box display="flex" flexWrap="wrap" gap={1} mt={1} mb={2}>
            {categories.map((cat) => {
              const selected_cat = availableCategories.find((c) => c.id === cat.id);
              if (!selected_cat) return null;
              return (
                <Chip
                  key={selected_cat.id}
                  label={selected_cat.name}
                  onDelete={() => handleRemoveCategory(selected_cat.id)}
                  color="primary"
                  sx={{ fontWeight: 'bold' }}
                />
              );
            })}
          </Box>
        </formData.FormContainer>
      </formData.AppForm>
    </Box>
  );
});

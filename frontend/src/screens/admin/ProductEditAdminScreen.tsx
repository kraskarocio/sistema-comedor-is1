import EditIcon from '@mui/icons-material/Edit';
import { Avatar, Box, Container, Paper, Typography } from '@mui/material';

import FormProduct from '@/components/FormProduct/FormProduct';
import { theme } from '@/config/theme';
import { Product, ProductUpdate } from '@/models/Product';
import { useProductUpdate } from '@/services/ProductServices';

export function ProductEditAdminScreen({
  item,
  onClose,
  onSuccess,
  onError,
}: {
  item: Product;
  onClose: () => void;
  onSuccess?: () => void;
  onError?: (err: any) => void;
}) {
  const { mutate, error } = useProductUpdate();

  const handleSubmit = (data: ProductUpdate) => {
    mutate(data, {
      onSuccess: () => {
        onSuccess?.();
        onClose();
      },
      onError: (err: any) => {
        onError?.(err);
      },
    });
  };

  return (
    <Container
      component="main"
      maxWidth="md"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        py: 6,
      }}
    >
      <Paper
        elevation={6}
        sx={{
          mt: 3,
          p: 4,
          borderRadius: 4,
          textAlign: 'center',
          width: '100%',
          backdropFilter: 'blur(8px)',
        }}
      >
        <Avatar
          sx={{
            m: '0 auto 1rem',
            bgcolor: theme.palette.turquoise.main,
            width: 56,
            height: 56,
          }}
        >
          <EditIcon fontSize="medium" />
        </Avatar>
        <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.dark }}>
          Edit Product
        </Typography>
        <Typography
          variant="subtitle1"
          sx={{
            color: theme.palette.text.secondary,
            mb: 3,
          }}
        >
          Update the product details below
        </Typography>
        <Box mt={2}>
          <FormProduct mode="edit" title="" initialData={item} submitError={error} onSubmit={handleSubmit} />
        </Box>
      </Paper>
    </Container>
  );
}

import { Alert, Box, Card, CardMedia, Chip, CircularProgress, Container, Typography } from '@mui/material';

import { AddToCartButton } from '@/components/AddToCartButton/AddToCartButton';
import { CategoryScrollableSection } from '@/components/ScrollableCategorySection/ScrollableCategorySection';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';
import { Relation } from '@/models/Marketeable';
import { useMarketeable } from '@/services/MenuService';

type Props = {
  id: string;
};

export function ComboDetailScreen({ id }: Props) {
  const { data: combo, isLoading: loading, error } = useMarketeable('combos', Number(id));

  if (loading) {
    return (
      <CommonClientLayout title="Loading combo...">
        <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
          <CircularProgress />
        </Container>
      </CommonClientLayout>
    );
  }

  if (error) {
    return (
      <CommonClientLayout title="Error">
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Alert severity="error">{error.message}</Alert>
        </Container>
      </CommonClientLayout>
    );
  }

  if (!combo) {
    return (
      <CommonClientLayout title="Combo not found">
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Alert severity="warning">Combo not found</Alert>
        </Container>
      </CommonClientLayout>
    );
  }

  return (
    <CommonClientLayout title={combo.name}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4, alignItems: 'flex-start' }}>
          <Box sx={{ flex: '0 0 auto' }}>
            <Card sx={{ maxWidth: 400, boxShadow: 3 }}>
              <CardMedia
                component="img"
                image={combo.urlImage}
                alt={combo.name}
                sx={{
                  height: 300,
                  objectFit: 'cover',
                }}
              />
            </Card>
          </Box>

          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" gutterBottom>
              {combo.name}
            </Typography>

            {combo.categories?.length > 0 && <CategoryScrollableSection categories={combo.categories} />}

            <Typography variant="body1" color="text.secondary" gutterBottom>
              {combo.description}
            </Typography>

            <Typography variant="h5" color="primary" gutterBottom sx={{ mt: 2 }}>
              ${combo.price}
            </Typography>
            <Box sx={{ mt: 4, mb: 4, ml: 8, mr: 8 }}>
              {combo.composedBy && combo.composedBy.length > 0 ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 2,
                    justifyContent: 'center',
                    alignItems: 'center',
                    px: 2,
                    py: 3,
                  }}
                >
                  {combo.composedBy.map((product: Relation, index: number) => (
                    <Chip
                      key={product.id || index}
                      label={`${product.name}`}
                      variant="outlined"
                      color="primary"
                      size="medium"
                      sx={{
                        px: 2,
                        py: 1,
                        fontSize: '0.875rem',
                      }}
                    />
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 3, px: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    No products available for this combo.
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
          <AddToCartButton marketeable={combo}/>
        </Box>
      </Container>
    </CommonClientLayout>
  );
}

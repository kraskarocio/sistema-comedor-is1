import { Container, Typography, Box, CircularProgress, Alert, Card, CardMedia, Chip } from "@mui/material";
import { CommonClientLayout } from "@/layouts/CommonClientLayout/CommonClientLayout";
import { AddToCartButton } from "@/components/AddToCartButton/AddToCartButton";
import { useGetMarketeable } from "@/services/MenuService";

import { Relation } from "@/models/Marketeable";

type Props = {
  id: string;
};

export function ProductDetailScreen({ id }: Props) {

  const { data: product, isLoading: loading, error } = useGetMarketeable("products", Number(id));

  if (loading) {
    return (
      <CommonClientLayout title="Cargando producto...">
        <Container maxWidth="lg" sx={{ py: 4, textAlign: "center" }}>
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

  if (!product) {
    return (
      <CommonClientLayout title="Producto no encontrado">
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Alert severity="warning">Producto no encontrado</Alert>
        </Container>
      </CommonClientLayout>
    );
  }

  return (
    <CommonClientLayout title={product.name}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 4, alignItems: "flex-start" }}>
          <Box sx={{ flex: "0 0 auto" }}>
            <Card sx={{ maxWidth: 400, boxShadow: 3 }}>
              <CardMedia
                component="img"
                image={product.urlImage}
                alt={product.name}
                sx={{
                  height: 300,
                  objectFit: "cover"
                }}
              />
            </Card>
          </Box>
          
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" gutterBottom>
              {product.name}
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              {product.description}
            </Typography>
            
            <Typography variant="h5" color="primary" gutterBottom sx={{ mt: 2 }}>
              ${product.price}
            </Typography>
            
            <Box sx={{ mt: 4, mb: 4, ml: 8, mr: 8 }}>
              {product.composedBy && product.composedBy.length > 0 ? (
                <Box sx={{ 
                  display: "flex", 
                  flexWrap: "wrap", 
                  gap: 2,
                  justifyContent: "center",
                  alignItems: "center",
                  px: 2,
                  py: 3
                }}>
                  {product.composedBy.map((ingredient: Relation, index: number) => (
                    <Chip
                      key={ingredient.id || index}
                      label={`${ingredient.name}`}
                      variant="outlined"
                      color="primary"
                      size="medium"
                      sx={{ 
                        px: 2, 
                        py: 1,
                        fontSize: "0.875rem"
                      }}
                    />
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: "center", py: 3, px: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    No ingredients available for this product.
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
          <AddToCartButton/>
        </Box>
      </Container>
    </CommonClientLayout>
  );
}
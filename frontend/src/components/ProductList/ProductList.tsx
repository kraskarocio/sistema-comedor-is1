import { Alert, Box, Container, Grid, Pagination as MuiPagination, Skeleton, Stack, Typography } from "@mui/material";

import type { Product, ProductFilters } from "@/models/Product";
import { useMenuList } from "@/services/MenuService";

import { ProductCard } from "../ProductCard/ProductCard";

type Props = {
  filters: ProductFilters & { onPageChange: (page: number) => void };
  onOpenDetail?: (id: number) => void;
};

export function ProductList({ filters, onOpenDetail }: Props) {
  const { data, isLoading, isError, error } = useMenuList(filters);

  // Loading — skeleton cards instead of a text line
  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Grid container spacing={2}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid key={i} size={{ xs: 6, sm: 4, md: 3 }}>
              <Skeleton variant="rectangular" height={220} sx={{ borderRadius: 2 }} />
              <Skeleton sx={{ mt: 1, width: "80%" }} />
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  // Error — MUI Alert
  if (isError) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">{error instanceof Error ? error.message : "Oops, something went wrong"}</Alert>
      </Container>
    );
  }

  // Empty state — Typography + centered Box
  if (!data || data.items.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="h6" gutterBottom>
            No items match your filters.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting the filters or search.
          </Typography>
        </Box>
      </Container>
    );
  }

  const pages = Math.ceil(data.total / data.pageSize) || 1;

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        {/* Cards grid */}
        <Grid container spacing={2}>
          {data.items.map((p: Product) => (
            <Grid key={p.id} size={{ xs: 6, sm: 4, md: 3 }}>
              <Box sx={{ height: "100%" }}>
                <ProductCard product={p} onClick={() => onOpenDetail?.(p.id)} />
              </Box>
            </Grid>
          ))}
        </Grid>

        {/* Pagination */}
        {pages > 1 && (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <MuiPagination
              page={data.page}
              count={pages}
              onChange={(_, page) => filters.onPageChange(page)}
              showFirstButton
              showLastButton
              variant="outlined"
              shape="rounded"
              aria-label="pagination"
            />
          </Box>
        )}
      </Stack>
    </Container>
  );
}

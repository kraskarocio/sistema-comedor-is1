import { Alert, Box, Container, Grid, Pagination as MuiPagination, Skeleton, Stack, Typography } from '@mui/material';

import type { Marketeable, MarketeableFilters } from '@/models/Marketeable';
import { Endpoint, useMarketeableList } from '@/services/MenuService';

import { MarketeableCard } from '../MarketeableCard/MarketeableCard';

type Props = {
  endpoint: Endpoint;
  filters: MarketeableFilters & { onPageChange: (page: number) => void };
  onOpenDetail?: (id: number) => void;
};

export function MarketeableList({ endpoint, filters, onOpenDetail }: Props) {
  const { data, isLoading, isError, error } = useMarketeableList(endpoint, filters);

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Grid container spacing={2}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid key={i} size={{ xs: 6, sm: 4, md: 3 }}>
              <Skeleton variant="rectangular" height={220} sx={{ borderRadius: 2 }} />
              <Skeleton sx={{ mt: 1, width: '80%' }} />
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  if (isError) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">{error instanceof Error ? error.message : 'Oops, something went wrong'}</Alert>
      </Container>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box sx={{ textAlign: 'center' }}>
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
        <Grid container spacing={2}>
          {data.items.map((m: Marketeable) => (
            <Grid key={m.id} size={{ xs: 6, sm: 4, md: 3 }}>
              <Box sx={{ height: '100%' }}>
                <MarketeableCard marketeable={m} onClick={() => onOpenDetail?.(m.id)} />
              </Box>
            </Grid>
          ))}
        </Grid>

        {pages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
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

import { Alert, Box, Container, Paper, Skeleton, TablePagination, Typography } from '@mui/material';
import { useState } from 'react';

import { Order } from '@/models/Order';
import { useMyOrdersPaginated } from '@/services/OrderServices';

import { OrderCard } from './OrderCard';

export function MyTableOrders() {
  const FIRST_PAGE = 0;
  const [page, setPage] = useState(FIRST_PAGE);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data, isLoading, error, isError, refetch } = useMyOrdersPaginated(page, rowsPerPage, 'desc');

  if (isLoading) {
    return (
      <Box sx={{ width: '90%' }}>
        <Paper
          sx={{
            width: '100%',
            mb: 2,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            justifyContent: 'space-around',
            alignItems: 'center',
            gap: 3,
          }}
        >
          {Array.from({ length: 8 }).map(() => (
            <Skeleton variant="rounded" width="100%" height={100} />
          ))}
        </Paper>
      </Box>
    );
  }

  if (isError) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">{error instanceof Error ? error.message : 'Oops, something went wrong'}</Alert>
      </Container>
    );
  }

  const orders = data?.content ?? [];
  const total = data?.totalElements ?? 0;

  if (!orders || orders.length === 0) {
    return <Typography>No orders found</Typography>;
  }

  return (
    <Box sx={{ width: '90%' }}>
      <Paper sx={{ width: '100%', mb: 2, p: 2, display: 'flex', flexDirection: 'column' }}>
        {orders.map((order: Order) => (
          <OrderCard order={order} refetchOrders={refetch} />
        ))}
        <TablePagination
          rowsPerPageOptions={[10]}
          component="div"
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(FIRST_PAGE);
          }}
        />
      </Paper>
    </Box>
  );
}

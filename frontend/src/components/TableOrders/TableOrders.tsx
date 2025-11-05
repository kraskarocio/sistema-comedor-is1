import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from '@mui/material';
import { useState } from 'react';

import { SIZE_CELL } from '@/common/constants';
import { theme } from '@/config/theme';
import { usePaginatedOrders } from '@/services/OrderServices';

import { OrderRow } from './OrderRow';
import { HeadCell, headCells } from './constants';

export function TableOrders() {
  const FIRST_PAGE = 0;
  const [page, setPage] = useState(FIRST_PAGE);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data, isLoading, error, refetch } = usePaginatedOrders(page, rowsPerPage);

  const orders = data?.content ?? [];
  const total = data?.totalElements ?? 0;
  const emptyRows = rowsPerPage - orders.length;

  return (
    <Box sx={{ width: '100%' }}>
      <Paper
        sx={{
          width: '100%',
          mb: 2,
          p: 2,
          borderRadius: 3,
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        }}
      >
        <TableContainer>
          <Table sx={{ minWidth: 750 }}>
            <TableHead>
              <TableRow sx={{ backgroundColor: theme.palette.turquoise.turquoiseBlur }}>
                {headCells.map((headCell: HeadCell) => (
                  <TableCell
                    sx={{ fontWeight: 'bold' }} /* color: '#aee7dfff' */
                    key={headCell.id}
                    align={headCell.numeric ? 'right' : 'left'}
                    padding="normal"
                  >
                    {headCell.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={6}>Error loading orders</TableCell>
                </TableRow>
              ) : orders.length > 0 ? (
                orders.map((order) => <OrderRow key={order.id} order={order} refetchOrders={refetch} />)
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No orders found
                  </TableCell>
                </TableRow>
              )}
              {emptyRows > 0 && (
                <TableRow style={{ height: SIZE_CELL * emptyRows }}>
                  <TableCell colSpan={6} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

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

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import { useEffect, useState } from 'react';

import { Order, SIZE_CELL, SortableKeys } from '@/common/constants';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { ProductEditAdminScreen } from '@/screens/admin/ProductEditAdminScreen';
import { usePaginatedProducts, useProductDelete } from '@/services/ProductServices';
import { formatPrice } from '@/utils/formatter';

import { FeedbackSnackbar } from '../FeedbackSnackbar/FeedbackSnackbar';
import { ItemsModal } from '../ItemsModal/ItemsModal';
import { CategoryScrollableSectionVertical } from '../ScrollableCategorySection/ScrollableCategorySectionVertical';
import { ActionsTable } from './ActionsTable';
import { Pagination } from './Pagination';
import { TableHeader } from './TableHeader';

export function ProductsTable({ onRefetch }: { onRefetch?: (fn: () => void, isLoading: boolean) => void }) {
  const FIRST_PAGE = 0;
  const [orderMode, setOrderMode] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<SortableKeys>('name');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const { mutate: deleteProduct } = useProductDelete();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();

  const { data, isLoading, error, refetch } = usePaginatedProducts(
    page,
    rowsPerPage,
    orderBy,
    orderMode,
    search.trim() || undefined,
  );

  useEffect(() => {
    if (onRefetch) {
      onRefetch(refetch, isLoading);
    }
  }, [refetch, isLoading, onRefetch]);

  const rows = data?.content ?? [];
  const total = data?.totalElements ?? 0;
  const emptyRows = rowsPerPage - rows.length;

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
        <TextField
          label="Search by product name"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(FIRST_PAGE);
          }}
          fullWidth
          sx={{
            mb: 3,
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
            },
          }}
        />
        <TableContainer>
          <Table sx={{ minWidth: 750 }}>
            <TableHeader orderBy={orderBy} orderMode={orderMode} setOrderMode={setOrderMode} setOrderBy={setOrderBy} />
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7}>Loading...</TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={7}>Error loading products</TableCell>
                </TableRow>
              ) : rows.length > 0 ? (
                rows.map((row) => (
                  <TableRow hover key={row.id} sx={{ cursor: 'pointer' }}>
                    <TableCell component="th" scope="row" sx={{ width: 250 }}>
                      {row.name}
                    </TableCell>
                    <TableCell align="right" sx={{ width: 300 }}>
                      {row.description}
                    </TableCell>
                    <TableCell align="right">{formatPrice(row.price)}</TableCell>
                    <TableCell align="right">{row.maxStockPossible}</TableCell>
                    <TableCell align="right">
                      <ItemsModal title="Ingredients" items={row.ingredients} />
                    </TableCell>
                    <TableCell align="right">
                      <CategoryScrollableSectionVertical categories={row.categories} />
                    </TableCell>
                    <ActionsTable
                      typeItem="product"
                      row={row}
                      EditComponent={ProductEditAdminScreen}
                      onDelete={(item, options = {}) =>
                        deleteProduct(
                          { id: item.id },
                          {
                            ...options,
                            onSuccess: () => {
                              showSnackbar('Product deleted successfully', 'success');
                              options?.onSuccess?.();
                            },
                            onError: (err: any) => {
                              showSnackbar(err?.detail || 'Error deleting product', 'error');
                              options?.onError?.(err);
                            },
                          },
                        )
                      }
                      showSnackbar={showSnackbar}
                    />
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7}>No products found</TableCell>
                </TableRow>
              )}
              {emptyRows > 0 && (
                <TableRow style={{ height: SIZE_CELL * emptyRows }}>
                  <TableCell colSpan={7} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <Pagination
          rowsLength={total}
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          setPage={setPage}
          setRowsPerPage={setRowsPerPage}
        />
      </Paper>
      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </Box>
  );
}

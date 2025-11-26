import { TablePagination } from '@mui/material';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import { useState } from 'react';

import { Order, SIZE_CELL, SortableKeys } from '@/common/constants';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { ComboEditAdminScreen } from '@/screens/admin/ComboEditAdminScreen';
import { useComboDelete, usePaginatedCombos } from '@/services/ComboServices';
import { formatPrice } from '@/utils/formatter';

import { FeedbackSnackbar } from '../FeedbackSnackbar/FeedbackSnackbar';
import { ActionsTable } from '../ProductsTable/ActionsTable';
import { TableHeader } from '../ProductsTable/TableHeader';
import { CategoryScrollableSectionVertical } from '../ScrollableCategorySection/ScrollableCategorySectionVertical';

export function CombosTable() {
  const FIRST_PAGE = 0;
  const [orderMode, setOrderMode] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<SortableKeys>('name');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [search, setSearch] = useState('');
  const { mutate: deleteCombo } = useComboDelete();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();

  const { data, isLoading, error } = usePaginatedCombos(
    page,
    rowsPerPage,
    orderBy,
    orderMode,
    search.trim() || undefined,
  );

  const rows = data?.content ?? [];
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
          label="Search by combo name"
          variant="outlined"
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
                  <TableCell colSpan={6}>Loading...</TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={6}>Error loading combos</TableCell>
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
                      <CategoryScrollableSectionVertical categories={row.categories} />
                    </TableCell>
                    <ActionsTable
                      typeItem="combo"
                      row={row}
                      EditComponent={ComboEditAdminScreen}
                      onDelete={(item, options = {}) =>
                        deleteCombo(
                          { id: item.id },
                          {
                            ...options,
                            onSuccess: () => {
                              showSnackbar('Combo deleted successfully', 'success');
                              options?.onSuccess?.();
                            },
                            onError: (err: any) => {
                              showSnackbar(err?.detail || 'Error deleting combo', 'error');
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
                  <TableCell colSpan={6}>No combos found</TableCell>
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
          count={data?.totalElements ?? 0}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(FIRST_PAGE);
          }}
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

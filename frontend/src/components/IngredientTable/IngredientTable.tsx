import { TablePagination, TableSortLabel } from '@mui/material';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import { useState } from 'react';

import { Order, SIZE_CELL } from '@/common/constants';
import { theme } from '@/config/theme';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { Ingredient } from '@/models/Ingredients.ts';
import { IngredientEditAdminScreen } from '@/screens/admin/IngredientEditAdminScreen';
import { useIngredientDelete, usePaginatedIngredients } from '@/services/IngredientService';

import { FeedbackSnackbar } from '../FeedbackSnackbar/FeedbackSnackbar';
import { ActionsTable } from '../ProductsTable/ActionsTable';
import { HeadCell, SortableKeys, headCells } from './constants';

export function IngredientTable() {
  const FIRST_PAGE = 0;
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchByName, setSearchByName] = useState('');
  const { mutate: deleteIngredient } = useIngredientDelete();
  const [orderMode, setOrderMode] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<SortableKeys>('name');
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();

  const { data, isLoading, error } = usePaginatedIngredients(
    page,
    rowsPerPage,
    orderBy,
    orderMode,
    searchByName.trim() || undefined,
  );

  const ingredients = data?.content ?? [];
  const total = data?.totalElements ?? 0;
  const emptyRows = rowsPerPage - ingredients.length;

  const createSortHandler = (property: SortableKeys) => () => {
    const isAsc = orderBy === property && orderMode === 'asc';
    setOrderMode(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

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
          label="Search by ingredient name"
          variant="outlined"
          value={searchByName}
          onChange={(e) => {
            setSearchByName(e.target.value);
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
            <TableHead>
              <TableRow sx={{ backgroundColor: theme.palette.turquoise.turquoiseBlur }}>
                {headCells.map((headCell: HeadCell) => {
                  return (
                    <TableCell
                      key={headCell.id}
                      align={headCell.numeric ? 'right' : 'left'}
                      padding="normal"
                      sortDirection={orderBy === headCell.id ? orderMode : false}
                      sx={{ fontWeight: 'bold' }} /* color: '#aee7dfff' */
                    >
                      {headCell.isSortable ? (
                        <TableSortLabel
                          active={orderBy === headCell.id}
                          direction={orderBy === headCell.id ? orderMode : 'asc'}
                          onClick={createSortHandler(headCell.id as SortableKeys)}
                        >
                          {headCell.label}
                        </TableSortLabel>
                      ) : (
                        headCell.label
                      )}
                    </TableCell>
                  );
                })}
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
                  <TableCell colSpan={6}>Error loading ingredients</TableCell>
                </TableRow>
              ) : ingredients.length > 0 ? (
                ingredients.map((ingredient: Ingredient) => (
                  <TableRow key={ingredient.id}>
                    <TableCell>{ingredient.name}</TableCell>
                    <TableCell align={'right'}>{ingredient.stock}</TableCell>
                    <ActionsTable
                      typeItem="ingredient"
                      row={ingredient}
                      EditComponent={IngredientEditAdminScreen}
                      onDelete={(item, options = {}) =>
                        deleteIngredient(
                          { id: item.id },
                          {
                            ...options,
                            onSuccess: () => {
                              showSnackbar('Ingredient deleted successfully', 'success');
                              options?.onSuccess?.();
                            },
                            onError: (err: any) => {
                              showSnackbar(err?.detail || 'Error deleting ingredient', 'error');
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
                  <TableCell colSpan={6} align="center">
                    No ingredients found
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
      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </Box>
  );
}

import { TablePagination } from '@mui/material';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { useState } from 'react';

import { Ingredient } from '@/models/Ingredients.ts';
import { IngredientEditAdminScreen } from '@/screens/admin/IngredientEditAdminScreen';
import { useIngredientDelete, usePaginatedIngredients } from '@/services/IngredientService';

import { ActionsTable } from '../ProductsTable/ActionsTable';

export function IngredientTable() {
  const FIRST_PAGE = 0;
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  // const [searchName, setSearchName] = useState('');
  const { mutate: deleteIngredient } = useIngredientDelete();

  const { data, isLoading } = usePaginatedIngredients(page, rowsPerPage, 'name', 'asc');
  const ingredients = data?.content ?? [];

  return (
    <Box sx={{ width: '100%' }}>
      <Paper sx={{ width: '100%', mb: 2 }}>
        <TableContainer>
          <Table sx={{ minWidth: 750 }} aria-labelledby="tableTitle">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Stock</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : ingredients.length > 0 ? (
                ingredients.map((ingredient: Ingredient) => (
                  <TableRow key={ingredient.id}>
                    <TableCell>{ingredient.name}</TableCell>
                    <TableCell>{ingredient.stock}</TableCell>
                    <ActionsTable
                      typeItem={'ingredient'}
                      row={ingredient}
                      EditComponent={IngredientEditAdminScreen}
                      onDelete={(item) => deleteIngredient({ id: item.id })}
                    />
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    No ingredients found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10]}
          component="div"
          count={data?.totalIngredients ?? 0}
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

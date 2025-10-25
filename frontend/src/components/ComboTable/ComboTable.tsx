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

import { Order } from '@/common/constants';
import { useComboDelete, usePaginatedCombos } from '@/services/ComboServices';
import { formatPrice } from '@/utils/formatter';

import { ActionsTable } from '../ProductsTable/ActionsTable';
import { TableHeader } from '../ProductsTable/TableHeader';
import { SortableKeys } from './constants';
import { ComboEditAdminScreen } from '@/screens/admin/ComboEditAdminScreen';

export function CombosTable() {
  const FIRST_PAGE = 0;
  const [orderMode, setOrderMode] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<SortableKeys>('name');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [search, setSearch] = useState('');
  const { mutate: deleteCombo } = useComboDelete();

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
      <Paper sx={{ width: '100%', mb: 2, p: 2 }}>
        <TextField
          label="Search Combo"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(FIRST_PAGE);
          }}
          fullWidth
          sx={{ mb: 2 }}
        />
        <TableContainer>
          <Table sx={{ minWidth: 750 }} aria-labelledby="tableTitle">
            <TableHeader orderBy={orderBy} orderMode={orderMode} setOrderMode={setOrderMode} setOrderBy={setOrderBy} />
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6}>Cargando...</TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={6}>Error al cargar combos</TableCell>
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
                    <ActionsTable
                      typeItem="combo"
                      row={row}
                      EditComponent={ComboEditAdminScreen}
                      onDelete={(item) => {
                        deleteCombo({ id: item.id });
                      }}
                    />
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6}>No se encontraron combos</TableCell>
                </TableRow>
              )}
              {emptyRows > 0 && (
                <TableRow style={{ height: 53 * emptyRows }}>
                  <TableCell colSpan={6} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10]}
          component="div"
          count={data?.totalCombos ?? 0}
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

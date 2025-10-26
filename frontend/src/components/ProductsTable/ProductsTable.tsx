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
import { ProductEditAdminScreen } from '@/screens/admin/ProductEditAdminScreen';
import { usePaginatedProducts, useProductDelete } from '@/services/ProductServices';
import { formatPrice } from '@/utils/formatter';

import { ActionsTable } from './ActionsTable';
import { Pagination } from './Pagination';
import { TableHeader } from './TableHeader';

export function ProductsTable() {
  const FIRST_PAGE = 0;
  const [orderMode, setOrderMode] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<SortableKeys>('name');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [search, setSearch] = useState('');
  const { mutate: deleteProduct } = useProductDelete();

  const { data, isLoading, error } = usePaginatedProducts(
    page,
    rowsPerPage,
    orderBy,
    orderMode,
    search.trim() || undefined,
  );

  const rows = data?.content ?? [];
  const total = data?.totalElements ?? 0;
  const emptyRows = rowsPerPage - rows.length;

  return (
    <Box sx={{ width: '100%' }}>
      <Paper sx={{ width: '100%', mb: 2, p: 2 }}>
        <TextField
          label="Search Product"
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
                  <TableCell colSpan={6}>Error al cargar productos</TableCell>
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
                      typeItem={'product'}
                      row={row}
                      EditComponent={ProductEditAdminScreen}
                      onDelete={(item) => {
                        deleteProduct({ id: item.id });
                      }}
                    />
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6}>No se encontraron productos</TableCell>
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
        <Pagination
          rowsLength={total}
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          setPage={setPage}
          setRowsPerPage={setRowsPerPage}
        />
      </Paper>
    </Box>
  );
}

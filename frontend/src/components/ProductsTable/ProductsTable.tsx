import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableRow from '@mui/material/TableRow';
import { useState } from 'react';

import { useProducts } from '@/services/ProductServices';
import { formatPrice } from '@/utils/formatter';

import { ActionsTable } from './ActionsTable';
import { Pagination } from './Pagination';
import { TableHeader } from './TableHeader';
import { Order, SortableKeys } from './constants';

export function ProductsTable() {
  const [orderMode, setOrderMode] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<SortableKeys>('name');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Sort string para el backend
  const sort = (orderMode === 'desc' ? `-${orderBy}` : orderBy) as 'name' | 'price' | '-name' | '-price';

  // Llamar al servicio
  const { data, isLoading, error } = useProducts({
    q: '',
    page: page + 1,
    pageSize: rowsPerPage,
    sort,
  });

  console.log('data', data);

  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const emptyRows = rowsPerPage - rows.length;

  const renderedRows = rows.map((row: any) => {
    return (
      <TableRow hover key={row.id} sx={{ cursor: 'pointer' }}>
        <TableCell component="th" scope="row" sx={{ width: 250 }}>
          {row.name}
        </TableCell>
        <TableCell align="right" sx={{ width: 300 }}>
          {row.description}
        </TableCell>
        <TableCell align="right">{formatPrice(row.price)}</TableCell>
        <TableCell align="right">{row.maxStockPossible}</TableCell>
        <ActionsTable row={row} />
      </TableRow>
    );
  });

  return (
    <Box sx={{ width: '100%' }}>
      <Paper sx={{ width: '100%', mb: 2 }}>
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
              ) : (
                renderedRows
              )}
              {emptyRows > 0 && (
                <TableRow style={{ height: 53 * emptyRows }}>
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

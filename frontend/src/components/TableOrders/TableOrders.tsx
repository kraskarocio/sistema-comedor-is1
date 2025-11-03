import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

import { usePaginatedOrders } from '@/services/OrderServices';

import { OrderRow } from './OrderRow';
import { HeadCell, headCells } from './constants';

export function TableOrders() {
  const { data, isLoading, refetch } = usePaginatedOrders();

  if (isLoading) return <div>Cargando...</div>;

  return (
    <>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {headCells.map((headCell: HeadCell) => (
                <TableCell key={headCell.id} align={headCell.numeric ? 'right' : 'left'} padding="normal">
                  {headCell.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {data?.content.map((order) => (
              <OrderRow key={order.id} order={order} refetchOrders={refetch} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}

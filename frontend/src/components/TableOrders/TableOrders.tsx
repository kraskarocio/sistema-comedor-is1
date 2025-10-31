import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from '@mui/material';
import { useState } from 'react';

import { FIRST_PAGE } from '@/common/constants';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { formatTime } from '@/utils/formatter';

import orders_mock from '../../mocks/orders.json';
import { FeedbackSnackbar } from '../FeedbackSnackbar/FeedbackSnackbar';
import { HeadCell, headCells } from './constants';

const STATUS_FLOW = ['incoming', 'preparing', 'ready_for_pickup', 'picked_up'];

const VALID_STATUS_TRANSITIONS: Record<string, string[]> = {
  incoming: ['preparing'],
  preparing: ['ready_for_pickup'],
  ready_for_pickup: ['picked_up'],
  picked_up: [],
};

export function TableOrders() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  //   const total = orders_mock?.length ?? 0;
  const [orders, setOrders] = useState<any[]>(orders_mock);
  const [filterStatus, setFilterStatus] = useState('all');
  const { showSnackbar, snackbar, handleClose } = useFeedbackSnackbar();

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'incoming':
        return { backgroundColor: '#fff0f0', color: '#b71c1c' };
      case 'preparing':
        return { backgroundColor: '#fff9e6', color: '#b26a00' };
      case 'ready_for_pickup':
        return { backgroundColor: '#e7f6e7', color: '#2e7d32' };
      case 'picked_up':
        return { backgroundColor: '#f0f0f0', color: '#555' };
      default:
        return {};
    }
  };

  //   const getAvailableNextStates = (currentStatus: string) => {
  //     const currentIndex = STATUS_FLOW.indexOf(currentStatus);
  //     if (currentIndex === -1) return [];
  //     return STATUS_FLOW.slice(currentIndex, currentIndex + 2);
  //   };
  const getAvailableNextStates = (currentStatus: string) => {
    const currentIndex = STATUS_FLOW.indexOf(currentStatus);
    return STATUS_FLOW.slice(currentIndex, STATUS_FLOW.length);
  };

  const handleStatusChange = (orderId: number, newStatus: string) => {
    setOrders((prevOrders) =>
      prevOrders.map((order) => {
        if (order.id !== orderId) return order;

        const currentStatus = order.status;
        const validNext = VALID_STATUS_TRANSITIONS[currentStatus] || [];

        if (!validNext.includes(newStatus)) {
          showSnackbar(`Invalid transition: cannot change from "${currentStatus}" to "${newStatus}".`, 'error');
          return order;
        }

        showSnackbar(`Order #${order.id} updated to "${newStatus}".`, 'success');

        return { ...order, status: newStatus };
      }),
    );
  };

  const filteredOrders = filterStatus === 'all' ? orders : orders.filter((order) => order.status === filterStatus);

  return (
    <Box sx={{ width: '90%' }}>
      <Paper sx={{ width: '100%', mb: 2, p: 2 }}>
        <Box display="flex" justifyContent="flex-end" mb={2}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Status Filter</InputLabel>
            <Select label="Status Filter" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="incoming">Incoming</MenuItem>
              <MenuItem value="preparing">Preparing</MenuItem>
              <MenuItem value="ready_for_pickup">Ready for Pickup</MenuItem>
              <MenuItem value="picked_up">Picked up</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <TableContainer>
          <Table aria-labelledby="tableTitle">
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
              {filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>{order.id}</TableCell>
                  <TableCell>{order.user.username}</TableCell>
                  <TableCell>{order.items.map((item: any) => item.name).join(', ')}</TableCell>
                  <TableCell>{formatTime(order.createdAt)}</TableCell>
                  <TableCell>
                    <Select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      size="small"
                      sx={{
                        width: 180,
                        ...getStatusStyle(order.status),
                        borderRadius: 1,
                        fontWeight: 500,
                      }}
                    >
                      {getAvailableNextStates(order.status).map((status) => (
                        <MenuItem key={status} value={status}>
                          {status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[10]}
          component="div"
          count={filteredOrders.length}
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

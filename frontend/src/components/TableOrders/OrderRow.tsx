import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TableCell,
  TableRow,
} from '@mui/material';
import { useState } from 'react';

import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { Items, Order, OrderStatus } from '@/models/Order';
import { useAdvanceOrderState } from '@/services/OrderServices';
import { formatPrice, formatTime } from '@/utils/formatter';

import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from './constants';

interface OrderRowProps {
  order: Order;
  refetchOrders: () => void;
}

export function OrderRow({ order, refetchOrders }: OrderRowProps) {
  const advanceOrder = useAdvanceOrderState();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();
  const [openReceipt, setOpenReceipt] = useState(false);

  console.log('order', order);
  const handleAdvance = () => {
    advanceOrder.mutate(order.id, {
      onSuccess: () => {
        showSnackbar('Order status updated successfully.', 'success');
        refetchOrders();
      },
      onError: (err: any) => {
        showSnackbar(err?.detail || 'Something went wrong. Please try again.', 'error');
      },
    });
  };

  const isAdvanceDisabled = order.status === OrderStatus.DELIVERED || order.status === OrderStatus.CANCELED;

  return (
    <>
      <TableRow key={order.id}>
        <TableCell>{order.id}</TableCell>
        <TableCell>{formatTime(order.createdAt)}</TableCell>
        <TableCell>
          {order?.items?.length
            ? order.items.map((item: Items) => (
                <div key={item.id}>
                  {item.name} ({item.quantity})
                </div>
              ))
            : 'Empty'}
        </TableCell>
        <TableCell>
          {order.paymentMethod === 'TRANSFER' ? (
            <Chip label="Transferencia" color="primary" variant="outlined" sx={{ fontWeight: 'bold' }} />
          ) : order.paymentMethod === 'CASH' ? (
            <Chip label="Efectivo" color="success" variant="outlined" sx={{ fontWeight: 'bold' }} />
          ) : (
            <Chip label={order.paymentMethod} />
          )}
        </TableCell>
        <TableCell>{formatPrice(order.totalPrice)}</TableCell>

        <TableCell>
          <Box gap={'1rem'} display={'flex'}>
            <Chip label={ORDER_STATUS_LABELS[order.status]} color={ORDER_STATUS_COLORS[order.status]} />
            <Button
              variant="outlined"
              size="small"
              onClick={handleAdvance}
              disabled={isAdvanceDisabled || advanceOrder.isPending}
            >
              Advance
            </Button>
            {order.paymentMethod === 'TRANSFER' && (
              <Button variant="outlined" size="small" onClick={() => setOpenReceipt(true)}>
                View Receipt
              </Button>
            )}
          </Box>
        </TableCell>
      </TableRow>

      <Dialog open={openReceipt} onClose={() => setOpenReceipt(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Payment Receipt</DialogTitle>
        <DialogContent>
          {order.urlReceipt ? (
            <img
              src={
                'https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/images/1763581114644-comprobante.png'
              }
              alt="Payment receipt"
              style={{ width: '100%', borderRadius: 8 }}
            />
          ) : (
            <p>No receipt uploaded.</p>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenReceipt(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </>
  );
}

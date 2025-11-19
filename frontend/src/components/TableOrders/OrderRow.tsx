import { Box, Button, Chip, TableCell, TableRow } from '@mui/material';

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

  const handleAdvance = () => {
    advanceOrder.mutate(order.id, {
      onSuccess: () => {
        showSnackbar('Order status updated successfully.', 'success');
        refetchOrders();
      },
      onError: () => {
        showSnackbar('Something went wrong. Please try again.', 'error');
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
          </Box>
        </TableCell>
      </TableRow>

      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </>
  );
}

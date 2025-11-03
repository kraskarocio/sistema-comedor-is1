import { Button, Chip, TableCell, TableRow } from '@mui/material';

import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { useAdvanceOrderState } from '@/services/OrderServices';

import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS, OrderStatus } from './constants';
import { formatTime } from '@/utils/formatter';

interface OrderRowProps {
  order: any;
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
        <TableCell>{order.user.username}</TableCell>
        <TableCell>{order.items.map((item: any) => item.name).join(', ')}</TableCell>
        <TableCell>{formatTime(order.createdAt)}</TableCell>
        <TableCell>
          <Chip label={ORDER_STATUS_LABELS[order.status]} color={ORDER_STATUS_COLORS[order.status]} />
        </TableCell>
        <TableCell>
          <Button
            variant="outlined"
            size="small"
            onClick={handleAdvance}
            disabled={isAdvanceDisabled || advanceOrder.isPending}
          >
            Advance
          </Button>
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

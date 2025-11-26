import CloseIcon from '@mui/icons-material/Close';
import {
    Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  IconButton,
  Modal,
  Stack,
  Typography,
} from '@mui/material';
import { useState } from 'react';

import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { Items, Order, OrderStatus } from '@/models/Order';
import { useCancelMyOrder } from '@/services/OrderServices';

import { ConfirmationMessage } from '../ConfirmationMessage/ConfirmationMessage';
import { FeedbackSnackbar } from '../FeedbackSnackbar/FeedbackSnackbar';
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from './constants';

type Props = {
  order: Order;
  refetchOrders: () => void;
};

export function OrderCard({ order, refetchOrders }: Props) {
  const cancelMyOrder = useCancelMyOrder();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();
  const [openModalCancel, setOpenModalCancel] = useState(false);

  const handleCancel = () => {
    cancelMyOrder.mutate(order.id, {
      onSuccess: () => {
        showSnackbar('Order cancelled successfully.', 'success');
        setOpenModalCancel(false);
        refetchOrders();
      },
      onError: (err: any) => {
        showSnackbar(err?.detail || 'Something went wrong. Please try again.', 'error');
      },
    });
  };

  return (
    <>
      <Card
        elevation={2}
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'row',
          p: 1,
          borderRadius: 2,
          mb: 2,
          transition: 'transform 120ms ease, box-shadow 120ms ease',
          '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 },
          justifyContent: 'space-between',
        }}
      >
        {order.status === OrderStatus.CREATED && (
          <IconButton
            aria-label="cancel order"
            onClick={() => setOpenModalCancel(true)}
            disabled={cancelMyOrder.isPending}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              color: 'error.main',
              '&:hover': { backgroundColor: 'rgba(255,0,0,0.1)' },
            }}
          >
            <CloseIcon />
          </IconButton>
        )}
        <CardHeader
          title={`Order #${order.id}`}
          subheader={new Date(order.createdAt).toLocaleString()}
          sx={{
            alignItems: 'center',
            width: '30%',
          }}
        />

        <Divider orientation="vertical" variant="middle" flexItem />

        <CardContent
          sx={{
            width: '40%',
          }}
        >
          <Stack
            spacing={0.5}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {order.items.map((item: Items) => (
              <Typography key={item.id} variant="body2" color="text.secondary">
                {item.name} ×{item.quantity}
              </Typography>
            ))}
          </Stack>
        </CardContent>

        <Divider orientation="vertical" variant="middle" flexItem />

        <CardActions
          sx={{
            justifyContent: 'space-around',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            WebkitJustifyContent: 'center',
            width: '30%',
          }}
        >
          <Chip label={ORDER_STATUS_LABELS[order.status]} color={ORDER_STATUS_COLORS[order.status]} />
          {order.status === OrderStatus.PENDING && (
            <Button
              variant="contained"
              color="error"
              onClick={handleCancel}
              disabled={cancelMyOrder.isPending}
            >
              {cancelMyOrder.isPending ? "Cancelling..." : "Cancel Order"}
            </Button>
          )}
        </CardActions>
      </Card>

      <Modal open={openModalCancel} onClose={() => setOpenModalCancel(false)}>
        <ConfirmationMessage
          msg={`Are you sure you want to cancel order #${order.id}?`}
          onClose={() => setOpenModalCancel(false)}
          onConfirm={handleCancel}
        />
      </Modal>

      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </>
  );
}

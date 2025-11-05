import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  TextField,
  Typography,
} from '@mui/material';

import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { useCart } from '@/contexts/CartContext';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';
import { OrderItemRequestDTO } from '@/models/Order';
import { useOrderCreate } from '@/services/OrderServices';

export function CartScreen() {
  const { cartItems, removeFromCart, updateQuantity, clearCart } = useCart();
  const { mutate: createOrder, isPending } = useOrderCreate();
  const { showSnackbar, snackbar, handleClose } = useFeedbackSnackbar();

  const handleQuantityChange = (id: number, value: string) => {
    const qty = Number(value);
    if (isNaN(qty) || qty < 0) return;
    updateQuantity(id, qty);
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity * (1 - (item?.discount || 0)), 0);

  const handleConfirmOrder = () => {
    const orderItems: OrderItemRequestDTO[] = cartItems.map((item) => ({
      item_id: item.id,
      type: item.typeItem,
      quantity: item.quantity,
    }));

    createOrder(orderItems, {
      onSuccess: (order) => {
        showSnackbar('Order created successfully!', 'success');
        console.log('Order created:', order);
        clearCart();
      },
      onError: (error) => {
        showSnackbar('Something went wrong. Please try again.', 'error');
        console.error(error);
      },
    });
  };

  return (
    <CommonClientLayout title="Cart">
      <Paper
        elevation={3}
        sx={{
          width: '100%',
          maxWidth: 800,
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Typography variant="h5" gutterBottom>
          Your Cart
        </Typography>

        {cartItems.length === 0 ? (
          <Typography>Your cart is empty.</Typography>
        ) : (
          <>
            {cartItems.map((item) => (
              <Card key={item.id} sx={{ display: 'flex', p: 2, borderRadius: 2 }}>
                <CardContent
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    justifyContent: 'flex-start',
                    p: 1,
                    width: '100%',
                  }}
                >
                  <Typography variant="h6">{item.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Price: ${item.price.toFixed(2)}
                  </Typography>
                  {item.discount && item.discount > 0 && (
                    <Typography variant="body2" color="success.main">
                      Discount: {item.discount * 100}%
                    </Typography>
                  )}
                </CardContent>

                <CardActions sx={{ alignItems: 'center' }}>
                  <TextField
                    label="Qty"
                    type="number"
                    size="small"
                    value={item.quantity}
                    onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                    slotProps={{
                      htmlInput: {
                        min: 0,
                        style: { width: 60, textAlign: 'center' },
                      },
                    }}
                  />
                </CardActions>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    pr: 2,
                    minWidth: 140,
                    justifyContent: 'flex-end',
                  }}
                >
                  <Typography variant="subtitle1">${(item.price * item.quantity).toFixed(2)}</Typography>

                  <IconButton color="error" onClick={() => removeFromCart(item.id)} aria-label="Remove item">
                    <DeleteOutlineIcon />
                  </IconButton>
                </Box>
              </Card>
            ))}

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
              <Typography variant="body1">Subtotal: ${subtotal.toFixed(2)}</Typography>
              <Typography variant="body1" color="success.main">
                Total (after discounts): ${total.toFixed(2)}
              </Typography>
            </Box>

            <Button
              variant="contained"
              color="primary"
              size="large"
              sx={{ mt: 2, alignSelf: 'flex-end' }}
              onClick={handleConfirmOrder}
              disabled={isPending}
            >
              {isPending ? <CircularProgress size={24} color="inherit" /> : 'Confirm order'}
            </Button>
          </>
        )}
      </Paper>

      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </CommonClientLayout>
  );
}

/* eslint-disable react-hooks/exhaustive-deps */
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';

import { ButtonStyled } from '@/common/styles';
import { useCart } from '@/contexts/CartContext';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';
import { OrderCreateRequestDTO, OrderItemRequestDTO } from '@/models/Order';
import { useOrderCreate } from '@/services/OrderServices';

export function CashPaymentScreen() {
  const theme = useTheme();
  const { cartItems, clearCart, cleanTotalPrice } = useCart();
  const { mutate: createOrder } = useOrderCreate();
  const [modal, setModal] = useState<{
    open: boolean;
    type: 'success' | 'error' | null;
    message: string;
  }>({ open: false, type: null, message: '' });
  const [, setLocation] = useLocation();
  const [orderId, setOrderId] = useState<number>(0);

  // const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity * (1 - (item?.discount || 0)), 0);

  useEffect(() => {
    return () => {
      // This runs when the user leaves the screen
      clearCart();
    };
  }, []);

  const handleConfirmOrder = () => {
    const orderItems: OrderItemRequestDTO[] = cartItems.map((item) => ({
      item_id: item.id,
      type: item.typeItem,
      quantity: item.quantity,
    }));

    const orderData: OrderCreateRequestDTO = {
      paymentMethod: 'CASH',
      urlReceipt: '',
      items: orderItems,
      totalPrice: cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0),
    };

    createOrder(orderData, {
      onSuccess: (orderCreate) => {
        setOrderId(orderCreate.id);
        console.log('orderCreate', orderCreate);
        setModal({
          open: true,
          type: 'success',
          message: 'Your order was created successfully!',
        });
        clearCart();
        cleanTotalPrice();
      },
      onError: (err: any) => {
        setModal({
          open: false,
          type: 'error',
          message: err?.detail || 'Something went wrong. Please try again.',
        });
      },
    });
  };

  const handleCloseModal = () => {
    setModal({ open: false, type: null, message: '' });
    setLocation('/');
  };

  return (
    <CommonClientLayout title="Cash Payment">
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Paper
          elevation={6}
          sx={{
            p: 4,
            borderRadius: 4,
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
            gap: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box>
            <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.dark }}>
              Cash Payment
            </Typography>
          </Box>
          <Typography variant="subtitle1" sx={{ textAlign: 'left', mb: 1 }}>
            Purchase Details
          </Typography>
          <Card
            sx={{
              borderRadius: 2,
              border: `1px solid ${theme.palette.grey[300]}`,
              p: 2,
            }}
          >
            <CardContent sx={{ display: 'flex', gap: 2 }}>
              <Box sx={{ flex: 1 }}>
                {cartItems.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    (No items)
                  </Typography>
                ) : (
                  cartItems.map((item) => (
                    <Typography key={item.id} sx={{ mb: 1 }}>
                      • {item.name} × {item.quantity}
                    </Typography>
                  ))
                )}
              </Box>

              <Divider orientation="vertical" flexItem />

              <Box sx={{ minWidth: 120 }}>
                {/* <Typography variant="body1" sx={{ mb: 1 }}>
                  Subtotal
                </Typography>
                <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                  ${subtotal.toFixed(2)}
                </Typography> */}
                <Typography variant="body1">Final Price</Typography>
                <Typography variant="h6" fontWeight="bold" sx={{ color: theme.palette.turquoise.dark }}>
                  ${total.toFixed(2)}
                </Typography>
              </Box>
            </CardContent>
          </Card>
          <Box sx={{ minWidth: 120 }}>
            <ButtonStyled fullWidth variant="contained" type="submit" onClick={handleConfirmOrder}>
              {'Confirm Order'}
            </ButtonStyled>
          </Box>
        </Paper>
      </Container>
      <Dialog open={modal.open} onClose={handleCloseModal} maxWidth="sm" fullWidth>
        <DialogTitle>{modal.message}</DialogTitle>
        {modal.type === 'success' && (
          <DialogContent
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                borderRadius: 2,
                display: 'inline-block',
              }}
            >
              <Box
                sx={{
                  padding: '10px',
                  borderRadius: 2,
                  background: theme.palette.turquoise.dark,
                  fontWeight: 'bold',
                  textAlign: 'center',
                }}
              >
                <Typography variant="subtitle1" fontWeight="bold">
                  Order ID: {String(orderId)}
                </Typography>
              </Box>
            </Box>
            <Box
              sx={{
                borderRadius: 2,
              }}
            >
              <Typography variant="body1" fontWeight="medium">
                Show this code at the counter to complete your payment!
              </Typography>
            </Box>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={handleCloseModal}>Close</Button>
        </DialogActions>
      </Dialog>
    </CommonClientLayout>
  );
}

import { Box, Card, CardContent, Container, Divider, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { useCart } from '@/contexts/CartContext';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';
import { useEffect } from 'react';

export function CashPaymentScreen() {
  const theme = useTheme();
  const { cartItems, clearCart } = useCart();
  const orderId = 12345;

  // const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity * (1 - (item?.discount || 0)), 0);

  useEffect(() => {
    return () => {
      // This runs when the user leaves the screen
      clearCart();
    };
  }, []);

  return (
    <CommonClientLayout title="Cash Payment">
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Card sx={{ borderRadius: 3, p: 3, textAlign: 'center' }}>
          <Box
            sx={{
              border: `2px solid ${theme.palette.grey[400]}`,
              borderRadius: 2,
              p: 1,
              mb: 3,
              display: 'inline-block',
            }}
          >
            <Typography variant="subtitle1" fontWeight="bold">
              Order ID: {orderId}
            </Typography>
          </Box>

          <Box
            sx={{
              border: `2px solid ${theme.palette.grey[400]}`,
              borderRadius: 2,
              p: 2,
              mb: 4,
            }}
          >
            <Typography variant="body1" fontWeight="medium">
              Show this code at the counter to complete your payment!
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
                <Typography variant="h6" color="primary" fontWeight="bold">
                  ${total.toFixed(2)}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Card>
      </Container>
    </CommonClientLayout>
  );
}

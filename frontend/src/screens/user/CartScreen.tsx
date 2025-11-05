import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Divider,
  IconButton,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';

import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';

export function CartScreen() {
  const [cartItems, setCartItems] = useState<any[]>([
    { id: 1, name: 'Burger Combo', price: 2500, discount: 0.1, quantity: 1 },
    { id: 2, name: 'Soda', price: 800, discount: 0, quantity: 2 },
    { id: 3, name: 'Pizza Promo', price: 3000, discount: 0.15, quantity: 1 },
  ]);

  const handleQuantityChange = (id: number, value: string) => {
    const qty = Number(value);
    if (isNaN(qty) || qty < 0) return;
    setCartItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity: qty } : item)));
  };

  const handleRemoveItem = (id: number) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity * (1 - item.discount), 0);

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
              <Card
                key={item.id}
                sx={{
                  display: 'flex',
                  p: 2,
                  borderRadius: 2,
                }}
              >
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
                  {item.discount > 0 && (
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

                  <IconButton color="error" onClick={() => handleRemoveItem(item.id)} aria-label="Remove item">
                    <DeleteOutlineIcon />
                  </IconButton>
                </Box>
              </Card>
            ))}

            <Divider sx={{ my: 2 }} />

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: 1,
              }}
            >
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
              onClick={() => alert('Order confirmed!')}
            >
              Confirm Order
            </Button>
          </>
        )}
      </Paper>
    </CommonClientLayout>
  );
}

import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import RemoveIcon from '@mui/icons-material/Remove';
import RemoveShoppingCartIcon from '@mui/icons-material/RemoveShoppingCart';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import {
  Box,
  Button,
  Card,
  CardMedia,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';

import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { useCart } from '@/contexts/CartContext';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';
import { OrderItemRequestDTO } from '@/models/Order';
import { useOrderCreate } from '@/services/OrderServices';
import { formatPrice } from '@/utils/formatter';

export function CartScreen() {
  const { cartItems, removeFromCart, updateQuantity, clearCart } = useCart();
  const { mutate: createOrder, isPending } = useOrderCreate();
  const { showSnackbar, snackbar, handleClose } = useFeedbackSnackbar();
  const theme = useTheme();
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity * (1 - (item?.discount || 0)), 0);
  const isCartEmpty = cartItems.length === 0;
  const isCartWithOneItem = cartItems.length === 1;

  const handleQuantityChange = (id: number, value: string) => {
    const qty = Number(value);
    if (isNaN(qty) || qty < 0) return;
    updateQuantity(id, qty);
  };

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
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
          <Box sx={{ flex: { md: '1 1 66%' } }}>
            <Card sx={{ mb: 4, borderRadius: 2 }}>
              <Box sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
                  <ShoppingCartIcon color="primary" />
                  <Typography variant="h5">Your Cart</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
                    {cartItems.length} {isCartWithOneItem ? 'item' : 'items'}
                  </Typography>
                </Stack>

                {isCartEmpty ? (
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <RemoveShoppingCartIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary">
                      Your cart is empty
                    </Typography>
                  </Box>
                ) : (
                  <Stack spacing={2}>
                    {cartItems.map((item) => (
                      <Card
                        key={item.id}
                        sx={{
                          display: 'flex',
                          p: 2,
                          borderRadius: 2,
                          bgcolor: 'background.paper',
                          boxShadow: theme.shadows[2],
                        }}
                      >
                        {item.urlImage ? (
                          <CardMedia
                            component="img"
                            sx={{
                              width: 120,
                              height: 120,
                              borderRadius: 1,
                              objectFit: 'cover',
                            }}
                            image={item.urlImage}
                          />
                        ) : (
                          <Box
                            sx={{
                              width: 120,
                              height: 120,
                              borderRadius: 1,
                              bgcolor: 'grey.200',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <FastfoodIcon sx={{ fontSize: 40, color: 'grey.400' }} />
                          </Box>
                        )}
                        <Box sx={{ flex: 1, ml: 2 }}>
                          <Typography variant="h6" sx={{ mb: 1 }}>
                            {item.name}
                          </Typography>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Typography variant="body2" color="text.secondary">
                              Unit price:
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                              {formatPrice(item.price)}
                            </Typography>
                            {item.discount && item.discount > 0 && (
                              <Typography variant="body2" color="success.main" sx={{ ml: 2 }}>
                                -{(item.discount * 100).toFixed(0)}% OFF
                              </Typography>
                            )}
                          </Stack>
                          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <IconButton
                                size="small"
                                onClick={() => handleQuantityChange(item.id, String(item.quantity - 1))}
                                disabled={item.quantity <= 1}
                              >
                                <RemoveIcon />
                              </IconButton>
                              <Typography sx={{ minWidth: 40, textAlign: 'center' }}>{item.quantity}</Typography>
                              <IconButton
                                size="small"
                                onClick={() => handleQuantityChange(item.id, String(item.quantity + 1))}
                              >
                                <AddIcon />
                              </IconButton>
                            </Stack>
                          </Box>
                        </Box>
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'flex-end',
                            minWidth: 100,
                            ml: 2,
                          }}
                        >
                          <Typography variant="h6" color="primary">
                            ${(item.price * item.quantity * (1 - (item?.discount || 0))).toFixed(2)}
                          </Typography>
                          {item.discount && item.discount > 0 && (
                            <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                              ${(item.price * item.quantity).toFixed(2)}
                            </Typography>
                          )}
                          <IconButton
                            color="error"
                            onClick={() => removeFromCart(item.id)}
                            sx={{ ml: 'auto' }}
                            aria-label="Remove item"
                          >
                            <DeleteOutlineIcon />
                          </IconButton>
                        </Box>
                      </Card>
                    ))}
                  </Stack>
                )}
              </Box>
            </Card>
          </Box>

          <Box sx={{ flex: { md: '1 1 33%' } }}>
            <Card sx={{ borderRadius: 2, position: 'sticky', top: 24 }}>
              <Box sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 3 }}>
                  Order Summary
                </Typography>
                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography color="text.secondary">Subtotal</Typography>
                    <Typography>${subtotal.toFixed(2)}</Typography>
                  </Box>
                  {subtotal !== total && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography color="success.main">Discounts</Typography>
                      <Typography color="success.main">-${(subtotal - total).toFixed(2)}</Typography>
                    </Box>
                  )}
                  <Divider />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="h6">Total</Typography>
                    <Typography variant="h6" color="primary">
                      ${total.toFixed(2)}
                    </Typography>
                  </Box>
                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    onClick={handleConfirmOrder}
                    disabled={isPending || isCartEmpty}
                    sx={{ mt: 2 }}
                  >
                    {isPending ? <CircularProgress size={24} color="inherit" /> : 'Proceed to Checkout'}
                  </Button>
                </Stack>
              </Box>
            </Card>
          </Box>
        </Box>
      </Container>

      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </CommonClientLayout>
  );
}

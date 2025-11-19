import { Box, Container, Paper, Typography } from '@mui/material';
import { z } from 'zod';

import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { theme } from '@/config/theme';
import { useAppForm } from '@/config/use-app-form';
import { useCart } from '@/contexts/CartContext';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';
import { OrderCreateRequestDTO, OrderItemRequestDTO } from '@/models/Order';
import { useOrderCreate } from '@/services/OrderServices';

const TransferPaymentSchema = z.object({
  proofImage: z.string().min(1, 'You must attach the payment receipt.'),
});

export function TransferPaymentScreen() {
  const { mutate: createOrder, error } = useOrderCreate();
  const { cartItems, clearCart, cleanTotalPrice } = useCart();
  const { showSnackbar, snackbar, handleClose } = useFeedbackSnackbar();

  const formData = useAppForm({
    defaultValues: {
      proofImage: '',
    },
    validators: {
      onChange: TransferPaymentSchema,
    },
    onSubmit: async ({ value }) => {
      const parsed = TransferPaymentSchema.parse(value);
      handleConfirmOrder(parsed?.proofImage);
      console.log('Parsed transfer payment data:', parsed);
      console.log('Submitting transfer payment:', value);
    },
  });

  const handleConfirmOrder = (image: string) => {
    const orderItems: OrderItemRequestDTO[] = cartItems.map((item) => ({
      item_id: item.id,
      type: item.typeItem,
      quantity: item.quantity,
    }));

    const orderData: OrderCreateRequestDTO = {
      paymentMethod: 'TRANSFER',
      urlRecepit: image,
      items: orderItems,
      totalPrice: cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0),
    };

    createOrder(orderData, {
      onSuccess: (order) => {
        showSnackbar('Order created successfully!', 'success');
        console.log('Order created:', order);
        clearCart();
        cleanTotalPrice();
      },
      onError: (error) => {
        showSnackbar('Something went wrong. Please try again.', 'error');
        console.error(error);
      },
    });
  };

  const ALIAS = 'maiz.store.pagos';

  return (
    <CommonClientLayout title="Transfer Payment">
      <Container maxWidth="sm" sx={{ padding: '2rem 0' }}>
        <Paper
          elevation={6}
          sx={{
            p: 4,
            borderRadius: 4,
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
          }}
        >
          <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.dark }}>
            Transfer Payment
          </Typography>

          <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary, mb: 3 }}>
            Please make the bank transfer and attach the receipt below.
          </Typography>

          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              background: theme.palette.turquoise.dark,
              fontWeight: 'bold',
              mb: 3,
              textAlign: 'center',
            }}
          >
            alias: {ALIAS}
          </Box>

          <formData.AppForm>
            <formData.FormContainer extraError={error}>
              <Box display="flex" flexDirection="column" alignItems="center" gap={3}>
                <formData.AppField
                  name="proofImage"
                  children={(field) => <field.ImageField label="Attach transfer receipt" screen="SIGN_UP" />}
                />
              </Box>
            </formData.FormContainer>
          </formData.AppForm>
        </Paper>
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

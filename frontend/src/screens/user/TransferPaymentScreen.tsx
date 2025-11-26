import { Box, Button, Container, Modal, Paper, Typography } from '@mui/material';
import { useState } from 'react';
import { useLocation } from 'wouter';
import { z } from 'zod';

import { theme } from '@/config/theme';
import { useAppForm } from '@/config/use-app-form';
import { useCart } from '@/contexts/CartContext';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';
import { OrderCreateRequestDTO, OrderItemRequestDTO } from '@/models/Order';
import { useOrderCreate } from '@/services/OrderServices';

const TransferPaymentSchema = z.object({
  proofImage: z.string().min(1, 'You must attach the payment receipt.'),
});

const ALIAS = 'maiz.store.pagos';

export function TransferPaymentScreen() {
  const { mutate: createOrder, error } = useOrderCreate();
  const { cartItems, clearCart, cleanTotalPrice } = useCart();
  const [, setLocation] = useLocation();
  const [modal, setModal] = useState<{
    open: boolean;
    type: 'success' | 'error' | null;
    message: string;
  }>({ open: false, type: null, message: '' });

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
      urlReceipt: image,
      items: orderItems,
      totalPrice: cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0),
    };

    createOrder(orderData, {
      onSuccess: () => {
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
          open: true,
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
                  children={(field) => <field.ImageField label="Upload payment receipt" screen="SIGN_UP" />}
                />
              </Box>
            </formData.FormContainer>
          </formData.AppForm>
        </Paper>
      </Container>
      <Modal open={modal.open} onClose={handleCloseModal}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            p: 4,
            width: 350,
            bgcolor: 'background.paper',
            borderRadius: 2,
            textAlign: 'center',
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" sx={{ mb: 2 }}>
            {modal.type === 'success' ? 'Order Completed' : 'Error'}
          </Typography>

          <Typography variant="body1" sx={{ mb: 3 }}>
            {modal.message}
          </Typography>

          <Button
            fullWidth
            variant="contained"
            color={modal.type === 'success' ? 'primary' : 'error'}
            onClick={handleCloseModal}
          >
            Continue
          </Button>
        </Box>
      </Modal>
    </CommonClientLayout>
  );
}

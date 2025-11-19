import { Box, Container, Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import { useState } from 'react';
// import { useLocation } from 'wouter';
import { z } from 'zod';

// import { FormRef } from '@/common/constants';
import { useAppForm } from '@/config/use-app-form';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';

const CreditCardSchema = z.object({
  cardNumber: z
    .string()
    .min(16, 'Card number must be 16 digits')
    .max(16, 'Card number must be 16 digits')
    .regex(/^\d+$/, 'Only numbers are allowed'),
  cvv: z
    .string()
    .min(3, 'CVV must be 3 digits')
    .max(3, 'CVV must be 3 digits')
    .regex(/^\d+$/, 'Only numbers are allowed'),
  cardholderName: z
    .string()
    .min(1, 'Cardholder name is required')
    .regex(/^[a-zA-Z\s]+$/, 'Only letters and spaces are allowed'),
  expiryDate: z.string().min(1, 'Expiry date is required'),
});

// type CreditCardForm = z.infer<typeof CreditCardSchema>;

export function CreditCardFormScreen() {
  //   const [, setLocation] = useLocation();
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  //   const formRef = useState<FormRef | null>(null);

  const formData = useAppForm({
    defaultValues: {
      cardNumber: '',
      cvv: '',
      cardholderName: '',
      expiryDate: '',
    },
    validators: {
      onChange: CreditCardSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        // TODO: Implement payment service
        console.log('Processing payment with:', value);
        setShowSuccessModal(true);

        /* setTimeout(() => {
          setShowSuccessModal(false);
          setLocation('/orders');
        }, 2000); */
      } catch (error) {
        console.log("Payment processing error:", error);
        setShowErrorModal(true);
      }
    },
  });

  const handleCloseErrorModal = () => {
    setShowErrorModal(false);
  };

  return (
    <CommonClientLayout title="Credit Card Details">
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom>
            Enter your card information
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please fill in your credit card details to complete the payment
          </Typography>
        </Box>

        <formData.AppForm>
          <formData.FormContainer extraError={Error('TODO: error')}>
            <formData.AppField name="cardNumber">
              {(field) => <field.CardNumberField label="Card Number" testId="card-number-input" />}
            </formData.AppField>

            <formData.AppField name="cardholderName">
              {(field) => <field.TextField label="Cardholder Name" testId="cardholder-name-input" />}
            </formData.AppField>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <formData.AppField name="expiryDate">
                {(field) => <field.CardExpiryField label="Expiry Date" testId="expiry-date-input" />}
              </formData.AppField>

              <formData.AppField name="cvv">
                {(field) => <field.CardCVVField label="CVV" testId="cvv-input" />}
              </formData.AppField>
            </Box>
          </formData.FormContainer>
        </formData.AppForm>

        <Dialog open={showSuccessModal}>
          <DialogTitle>Payment Successful</DialogTitle>
          <DialogContent>
            <Typography>Your order has been successfully placed and is now pending.</Typography>
          </DialogContent>
        </Dialog>

        <Dialog open={showErrorModal} onClose={handleCloseErrorModal}>
          <DialogTitle>Payment Error</DialogTitle>
          <DialogContent>
            <Typography>There was an error processing your payment. Please try again.</Typography>
          </DialogContent>
        </Dialog>
      </Container>
    </CommonClientLayout>
  );
}

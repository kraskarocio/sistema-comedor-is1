import CreditCardIcon from '@mui/icons-material/CreditCard';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { Box, Card, CardContent, Container, Grid, Typography, useTheme } from '@mui/material';
import { useState } from 'react';
import { useLocation } from 'wouter';

import { theme } from '@/config/theme';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';

type PaymentMethod = 'CARD' | 'CASH';

const paymentMethods = [
  {
    id: 'CARD',
    name: 'Credit/Debit Card',
    icon: (
      <CreditCardIcon
        sx={{
          fontSize: 48,
          color: theme.palette.turquoise.main,
        }}
      />
    ),
    description: 'Pay securely with your credit or debit card',
  },
  {
    id: 'CASH',
    name: 'Cash Payment',
    icon: (
      <MonetizationOnIcon
        sx={{
          fontSize: 48,
          color: theme.palette.turquoise.main,
        }}
      />
    ),
    description: 'Pay in cash at the counter',
  },
];

export function PaymentMethodScreen() {
  const theme = useTheme();
  const [, setLocation] = useLocation();
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);

  const handleMethodSelect = (method: PaymentMethod) => {
    setSelectedMethod(method);
    setLocation('/confirmation');
  };

  return (
    <CommonClientLayout title="Select Payment Method">
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          {paymentMethods.map((method) => (
            <Grid size={{ xs: 12, md: 6 }} key={method.id}>
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[4],
                  },
                  border: selectedMethod === method.id ? `2px solid ${theme.palette.primary.main}` : 'none',
                }}
                onClick={() => handleMethodSelect(method.id as PaymentMethod)}
              >
                <CardContent>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      gap: 2,
                    }}
                  >
                    <Box
                      sx={{
                        backgroundColor: theme.palette.grey[100],
                        borderRadius: '50%',
                        p: 2,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      {method.icon}
                    </Box>
                    <Typography variant="h6" component="h2">
                      {method.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {method.description}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </CommonClientLayout>
  );
}

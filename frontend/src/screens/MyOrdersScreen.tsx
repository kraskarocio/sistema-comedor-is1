import { Container } from '@mui/material';

import { MyTableOrders } from '@/components/TableOrders/MyTableOrders';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';

export function MyOrdersScreen() {
  return (
    <CommonClientLayout title="My Orders">
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <MyTableOrders />
      </Container>
    </CommonClientLayout>
  );
}

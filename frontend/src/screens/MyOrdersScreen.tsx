import { Container } from '@mui/material';

import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';
import { MyTableOrders } from '@/components/TableOrders/MyTableOrders';


export function MyOrdersScreen() {
  return (
    <CommonClientLayout title="My Orders">
      <Container maxWidth="lg" sx={{ py: 4 }}>
			<MyTableOrders/>
			</Container>
    </CommonClientLayout>
  );
}

import { BoxContainer } from '@/common/styles';
import { TableOrders } from '@/components/TableOrders/TableOrders';
import { CommonEmployeeLayout } from '@/layouts/CommonEmployeeLayout/CommonEmployeeLayout';

export function MainEmployeeScreen() {
  return (
    <CommonEmployeeLayout>
      <BoxContainer>
        <TableOrders />
      </BoxContainer>
    </CommonEmployeeLayout>
  );
}

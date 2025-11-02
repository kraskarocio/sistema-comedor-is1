import { Box } from '@mui/material';

import { BoxContainer } from '@/common/styles';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { ProductsTable } from '@/components/ProductsTable/ProductsTable';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

export function ProductAdminScreen() {
  return (
    <CommonAdminLayout>
      <BoxContainer>
        <Box alignSelf={'flex-start'}>
          <ButtonBack to="/" />
        </Box>
        <ProductsTable />
      </BoxContainer>
    </CommonAdminLayout>
  );
}

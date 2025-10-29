import { Box } from '@mui/material';

import { BoxContainer } from '@/common/styles';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { TableEmployee } from '@/components/TableEmployee/TableEmployee';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

export function EmployeeAdminScreen() {
  return (
    <CommonAdminLayout>
      <BoxContainer>
        <Box alignSelf={'flex-start'}>
          <ButtonBack to="/" />
        </Box>
        <TableEmployee />
      </BoxContainer>
    </CommonAdminLayout>
  );
}

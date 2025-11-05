import { Box, Typography } from '@mui/material';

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
        <Typography variant="h3" style={{ color: 'black' }}>
          Employees
        </Typography>
        <TableEmployee />
      </BoxContainer>
    </CommonAdminLayout>
  );
}

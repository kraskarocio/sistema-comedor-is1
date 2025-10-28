import { BoxContainer } from '@/common/styles';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { CombosTable } from '@/components/ComboTable/ComboTable';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { Box } from '@mui/material';

export function ComboAdminScreen() {
  return (
    <CommonAdminLayout>
      <BoxContainer>
        <Box alignSelf={'flex-start'}>
          <ButtonBack to="/" />
        </Box>
        <CombosTable />
      </BoxContainer>
    </CommonAdminLayout>
  );
}

import { BoxContainer } from '@/common/styles';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { IngredientTable } from '@/components/IngredientTable/IngredientTable';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { Box } from '@mui/material';

export function IngredientAdminScreen() {
  return (
    <CommonAdminLayout>
      <BoxContainer>
        <Box alignSelf={'flex-start'}>
          <ButtonBack to="/" />
        </Box>
        <IngredientTable />
      </BoxContainer>
    </CommonAdminLayout>
  );
}

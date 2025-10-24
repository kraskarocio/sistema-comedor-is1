import { Container, Grid } from '@mui/material';

import { CommonLayout } from '@/components/CommonLayout/CommonLayout.tsx';
import { IngredientTable } from '@/components/IngredientTable/IngredientTable';
import { TopBar } from '@/components/TopBar/TopBar';

export function IngredientAdminScreen() {
  return (
    <CommonLayout>
      <Grid gap={'6rem'} flexDirection={'column'} display={'flex'}>
        <TopBar />
        <Container>
          <IngredientTable />
        </Container>
      </Grid>
    </CommonLayout>
  );
}

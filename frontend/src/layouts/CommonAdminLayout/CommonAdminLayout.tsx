import { Container, Grid } from '@mui/material';

import { ContainerBox } from '@/components/CommonLayout/CommonLayout.styles';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { TopBar } from '@/components/TopBar/TopBar';

export const CommonAdminLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <ContainerBox>
      <Grid gap={'1rem'} flexDirection={'column'} display={'flex'}>
        <TopBar />
        <Container>
          <ErrorBoundary>{children}</ErrorBoundary>
        </Container>
      </Grid>
    </ContainerBox>
  );
};

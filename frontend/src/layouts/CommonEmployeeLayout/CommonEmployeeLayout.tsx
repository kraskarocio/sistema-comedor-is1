import { Container, Grid } from '@mui/material';

import { ContainerBox } from '@/components/CommonLayout/CommonLayout.styles';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';

export const CommonEmployeeLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <ContainerBox>
      <Grid gap={'1rem'} flexDirection={'column'} display={'flex'}>
        <Container>
          <ErrorBoundary>{children}</ErrorBoundary>
        </Container>
      </Grid>
    </ContainerBox>
  );
};

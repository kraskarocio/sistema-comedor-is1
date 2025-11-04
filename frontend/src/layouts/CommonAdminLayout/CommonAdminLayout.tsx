import { Box, Container } from '@mui/material';

import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { TopBarAdmin } from '@/components/TopBar/TopBarAdmin';
import { theme } from '@/config/theme';

export const CommonAdminLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <Box sx={{ minHeight: '100vh', background: theme.palette.turquoise.gradientDark }}>
      <TopBarAdmin />
      <ErrorBoundary>{children}</ErrorBoundary>
    </Box>
  );
};

export const ScreenAdminLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <CommonAdminLayout>
      <Container
        component="main"
        maxWidth="lg"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          py: '1.5rem',
          alignItems: 'center',
        }}
      >
        <Box display="flex" justifyContent="space-between" width="100%" mb={3}>
          <ButtonBack to="/" />
        </Box>
        {children}
      </Container>
    </CommonAdminLayout>
  );
};

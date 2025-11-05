import { Box, Container } from '@mui/material';

import { USER_ROLES } from '@/common/constants';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { TopBar } from '@/components/TopBar/TopBar';
import { theme } from '@/config/theme';

export const CommonAdminLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <Box sx={{ minHeight: '100vh', background: theme.palette.turquoise.gradientDark }}>
      <TopBar role={USER_ROLES.ADMIN} />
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

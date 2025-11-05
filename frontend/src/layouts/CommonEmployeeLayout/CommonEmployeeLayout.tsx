import { Box, Container } from '@mui/material';

import { USER_ROLES } from '@/common/constants';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { TopBar } from '@/components/TopBar/TopBar';
import { theme } from '@/config/theme';

export const CommonEmployeeLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <Box sx={{ minHeight: '100vh', background: theme.palette.turquoise.gradientDark }}>
      <TopBar role={USER_ROLES.EMPLOYEE} />
      <ErrorBoundary>{children}</ErrorBoundary>
    </Box>
  );
};

export const ScreenEmployeeLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <CommonEmployeeLayout>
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
        {/* <Box display="flex" justifyContent="space-between" width="100%" mb={3}>
          <ButtonBack to="/" />
        </Box> */}
        {children}
      </Container>
    </CommonEmployeeLayout>
  );
};

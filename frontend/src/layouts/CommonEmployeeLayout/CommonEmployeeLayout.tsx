import { Box, Container, useMediaQuery } from '@mui/material';
import { useCallback, useState } from 'react';

import { USER_ROLES } from '@/common/constants';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { ProfileMenu } from '@/components/ProfileMenu/ProfileMenu';
import { TopBar } from '@/components/TopBar/TopBar';
import { theme } from '@/config/theme';

export const CommonEmployeeLayout = ({ children }: React.PropsWithChildren) => {
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const close = useCallback(() => setOpen(false), []);
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  if (!isMobile && open) {
    close();
  }

  return (
    <Box sx={{ minHeight: '100vh', background: theme.palette.turquoise.gradientDark }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <TopBar role={USER_ROLES.EMPLOYEE} onMenuClick={toggle} />
        <ProfileMenu role={USER_ROLES.EMPLOYEE} />
      </Box>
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

import { Box, Container, useMediaQuery } from '@mui/material';
import { useCallback, useState } from 'react';

import { USER_ROLES } from '@/common/constants';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { SideBar } from '@/components/SideBar/SideBar';
import { TopBar } from '@/components/TopBar/TopBar';
import { theme } from '@/config/theme';

export const CommonAdminLayout = ({ children }: React.PropsWithChildren) => {
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const close = useCallback(() => setOpen(false), []);
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  if (!isMobile && open) {
    close();
  }

  return (
    <Box sx={{ minHeight: '100vh', background: theme.palette.turquoise.gradientDark }}>
      <TopBar role={USER_ROLES.ADMIN} onMenuClick={toggle} />
      <SideBar role={USER_ROLES.ADMIN} open={open} onClose={close} />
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
          <ButtonBack to="/" label={'Back to home'} />
        </Box>
        {children}
      </Container>
    </CommonAdminLayout>
  );
};

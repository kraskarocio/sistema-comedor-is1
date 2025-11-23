import { Box, Container, useMediaQuery } from '@mui/material';
import * as React from 'react';

import { USER_ROLES } from '@/common/constants';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { SideBar } from '@/components/SideBar/SideBar';
import { TopBar } from '@/components/TopBar/TopBar';
import { theme } from '@/config/theme';

type Props = React.PropsWithChildren<{
  title?: string;
}>;

export function CommonClientLayout({ title, children }: Props) {
  const [open, setOpen] = React.useState(false);
  const toggle = React.useCallback(() => setOpen((v) => !v), []);
  const close = React.useCallback(() => setOpen(false), []);
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  console.log('Rendering CommonClientLayout');
  console.log({ isMobile, open });
  if (!isMobile && open) {
    close();
  }

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <TopBar titleTopBar={title} role={USER_ROLES.USER} onMenuClick={toggle} />
      <SideBar role={USER_ROLES.USER} open={open} onClose={close} />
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
        <ErrorBoundary>{children}</ErrorBoundary>
      </Container>
    </Box>
  );
}

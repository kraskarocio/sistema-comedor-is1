import { Box, Toolbar } from '@mui/material';
import * as React from 'react';

import { USER_ROLES } from '@/common/constants';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { type NavItem, SideBar } from '@/components/SideBar/SideBarV2';
import { TopBar } from '@/components/TopBar/TopBar';

import { DEFAULT_ITEMS as DEFAULT_SIDEBAR_ITEMS } from './DefaultNavItems';
import { Main, SIDEBAR_DEFAULT_WIDTH } from './MainContent';

type Props = React.PropsWithChildren<{
  title?: string;
  sidebarItems?: NavItem[];
  sidebarHeader?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  sidebarAnchor?: 'left' | 'right';
  sidebarWidth?: number;
  persistOpenKey?: string | null;
}>;

export function CommonClientLayout({
  children,
  sidebarItems: extraSidebarItems,
  sidebarHeader,
  sidebarFooter,
  sidebarAnchor: anchor = 'left',
  sidebarWidth: width,
  persistOpenKey = null,
}: Props) {
  const [open, setOpen] = React.useState(false);
  const toggle = React.useCallback(() => setOpen((v) => !v), []);
  const close = React.useCallback(() => setOpen(false), []);
  const drawerW = width ?? SIDEBAR_DEFAULT_WIDTH;

  const mergedSidebarItems = React.useMemo<NavItem[]>(() => {
    if (!extraSidebarItems?.length) return DEFAULT_SIDEBAR_ITEMS;
    const map = new Map<string, NavItem>();
    DEFAULT_SIDEBAR_ITEMS.forEach((it) => map.set(it.to, it));
    extraSidebarItems.forEach((it) => {
      if (!map.has(it.to)) map.set(it.to, it);
    });
    return Array.from(map.values());
  }, [extraSidebarItems]);

  React.useEffect(() => {
    if (!persistOpenKey) return;
    const saved = localStorage.getItem(persistOpenKey);
    if (saved != null) setOpen(saved === '1');
  }, [persistOpenKey]);

  React.useEffect(() => {
    if (!persistOpenKey) return;
    localStorage.setItem(persistOpenKey, open ? '1' : '0');
  }, [persistOpenKey, open]);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <TopBar role={USER_ROLES.USER} onMenuClick={toggle} />
      <SideBar
        open={open}
        onClose={close}
        items={mergedSidebarItems}
        header={sidebarHeader}
        footer={sidebarFooter}
        anchor={anchor}
        width={drawerW}
      />
      <Box sx={{ display: 'flex', flex: 1, width: '100%', flexDirection: 'column' }}>
        <Toolbar />
        <Main open={open} drawerWidth={drawerW} anchor={anchor}>
          <Box
            sx={{
              width: '100%',
              maxWidth: 1200,
              mx: 'auto',
              px: 2,
              py: 2,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 2,
            }}
          >
            <ErrorBoundary>{children}</ErrorBoundary>
          </Box>
        </Main>
      </Box>
    </Box>
  );
}

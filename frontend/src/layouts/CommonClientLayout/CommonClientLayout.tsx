import LogoutIcon from '@mui/icons-material/Logout';
import { Box, Button, Stack, Toolbar } from '@mui/material';
import * as React from 'react';
import { Link } from 'wouter';

import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { type NavItem, SideBar } from '@/components/SideBar/SideBarV2';
import type { TopBarItem } from '@/components/TopBar/TopBarItem';
import { TopBar } from '@/components/TopBar/TopBarV2';
import { renderTopBarItem } from '@/components/TopBar/renderTopBarItem';
import { theme } from '@/config/theme';
import { useToken } from '@/services/TokenContext';

import { DEFAULT_ITEMS as DEFAULT_SIDEBAR_ITEMS } from './DefaultNavItems';
import { DEFAULT_TOPBAR_ITEMS } from './DefaultTopbarItems';
import { Main, SIDEBAR_DEFAULT_WIDTH } from './MainContent';

type Props = React.PropsWithChildren<{
  title?: string;
  sidebarItems?: NavItem[];
  topbarItems?: TopBarItem[];
  sidebarHeader?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  sidebarAnchor?: "left" | "right";
  sidebarWidth?: number;
  persistOpenKey?: string | null;
}>;

export function CommonClientLayout({
  children,
  title = "Products & Combos",
  sidebarItems: extraSidebarItems,
  topbarItems: extraTopbarItems,
  sidebarHeader,
  sidebarFooter,
  sidebarAnchor: anchor = "left",
  sidebarWidth: width,
  persistOpenKey = null,
}: Props) {
  const [open, setOpen] = React.useState(false);
  const toggle = React.useCallback(() => setOpen((v) => !v), []);
  const close = React.useCallback(() => setOpen(false), []);
  const drawerW = width ?? SIDEBAR_DEFAULT_WIDTH;
  const [, setToken] = useToken();

  const logOut = () => {
    setToken({ state: 'LOGGED_OUT' });
  };

  // Merge sidebar defaults + extras (dedupe by `to`, keep base order)
  const mergedSidebarItems = React.useMemo<NavItem[]>(() => {
    if (!extraSidebarItems?.length) return DEFAULT_SIDEBAR_ITEMS;
    const map = new Map<string, NavItem>();
    DEFAULT_SIDEBAR_ITEMS.forEach((it) => map.set(it.to, it));
    extraSidebarItems.forEach((it) => {
      if (!map.has(it.to)) map.set(it.to, it);
    });
    return Array.from(map.values());
  }, [extraSidebarItems]);

  // Merge topbar defaults + extras (dedupe by `key`, keep base order)
  const mergedTopbarItems = React.useMemo<TopBarItem[]>(() => {
    if (!extraTopbarItems?.length) return DEFAULT_TOPBAR_ITEMS;
    const map = new Map<string, TopBarItem>();
    DEFAULT_TOPBAR_ITEMS.forEach((it) => map.set(it.key, it));
    extraTopbarItems.forEach((it) => map.set(it.key, it)); // overwrite if same key
    return Array.from(map.values());
  }, [extraTopbarItems]);

  const rightNode = (
    <Stack direction="row" spacing={1} alignItems="center">
      {mergedTopbarItems.map((it) => renderTopBarItem(it, Link))}
      <Button
        component={Link}
        href="/login"
        onClick={logOut}
        color="inherit"
        startIcon={<LogoutIcon />}
        sx={{
          color: theme.palette.turquoise.contrastText,
          textTransform: 'none',
          fontWeight: 500,
          '&:hover': {
            color: theme.palette.turquoise.light,
          },
        }}
      >
        Log out
      </Button>
    </Stack>
  );

  React.useEffect(() => {
    if (!persistOpenKey) return;
    const saved = localStorage.getItem(persistOpenKey);
    if (saved != null) setOpen(saved === "1");
  }, [persistOpenKey]);

  React.useEffect(() => {
    if (!persistOpenKey) return;
    localStorage.setItem(persistOpenKey, open ? "1" : "0");
  }, [persistOpenKey, open]);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <TopBar title={title} color="brand" onMenuClick={toggle} topbarItems={mergedTopbarItems} rightNode={rightNode} />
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
              width: "100%",
              maxWidth: 1200,
              mx: "auto",
              px: 2,
              py: 2,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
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

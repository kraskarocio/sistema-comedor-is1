import { Box, CssBaseline, Toolbar } from "@mui/material";
import * as React from "react";

import { ErrorBoundary } from "@/components/ErrorBoundary/ErrorBoundary";
import { type NavItem, SideBar } from "@/components/SideBar/SideBarV2";
import { TopBar } from "@/components/TopBar/TopBarV2";

import { DEFAULT_ITEMS } from "./DefaultNavItems";
import { Main, SIDEBAR_DEFAULT_WIDTH } from "./MainContent";

type Props = React.PropsWithChildren<{
  title?: string;
  items?: NavItem[]; // <-- optional now
  sidebarHeader?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  anchor?: "left" | "right";
  width?: number;
  persistOpenKey?: string | null;
}>;

export function CommonClientLayout({
  children,
  title = "Products & Combos",
  items: extraItems,
  sidebarHeader,
  sidebarFooter,
  anchor = "left",
  width,
  persistOpenKey = null,
}: Props) {
  const [open, setOpen] = React.useState(false);
  const toggle = React.useCallback(() => setOpen((v) => !v), []);
  const close = React.useCallback(() => setOpen(false), []);
  const drawerW = width ?? SIDEBAR_DEFAULT_WIDTH;

  // 2) Merge defaults + extras (dedupe by `to`, base order preserved)
  const mergedItems = React.useMemo<NavItem[]>(() => {
    if (!extraItems?.length) return DEFAULT_ITEMS;
    const map = new Map<string, NavItem>();
    DEFAULT_ITEMS.forEach((it) => map.set(it.to, it)); // base first
    extraItems.forEach((it) => {
      if (!map.has(it.to)) map.set(it.to, it);
    }); // append new
    return Array.from(map.values());
  }, [extraItems]);

  // (Optional) persist open state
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
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <CssBaseline />
      <TopBar title={title} onMenuClick={toggle} />

      <SideBar
        open={open}
        onClose={close}
        items={mergedItems}
        header={sidebarHeader}
        footer={sidebarFooter}
        anchor={anchor}
        width={drawerW}
      />

      <Box sx={{ display: "flex", flex: 1, width: "100%", flexDirection: "column" }}>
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
              alignItems: "center", // center children horizontally
              // justifyContent: "center", // vertical centering
              textAlign: "center", // center text in typographic children
              gap: 2, // ← optional spacing between children
            }}
          >
            <ErrorBoundary>{children}</ErrorBoundary>
          </Box>
        </Main>
      </Box>
    </Box>
  );
}

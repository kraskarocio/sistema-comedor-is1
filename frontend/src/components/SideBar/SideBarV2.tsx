// src/components/SideBar/SideBar.tsx
import { Box, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar } from "@mui/material";
import * as React from "react";
import { useLocation, useRoute } from "wouter";

import { WouterLinkAdapter } from "@/router/WouterLinkAdapter";

export type NavItem = {
  label: string;
  to: string;
  icon: React.ReactElement;
  /** Optional pattern for active state, e.g. "/products/:id" */
  match?: string;
};

type SideBarProps = {
  open: boolean;
  onClose: () => void;
  items: NavItem[];
  header?: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
  anchor?: "left" | "right";
};

const DEFAULT_WIDTH = 280;

function NavRow({ item, onClose }: { item: NavItem; onClose: () => void }) {
  const [pathname] = useLocation();
  const [routeMatch] = useRoute(item.match ?? item.to);

  const active = !!routeMatch || pathname === item.to || pathname.startsWith(item.to + "/");

  return (
    <ListItemButton
      component={WouterLinkAdapter}
      to={item.to}
      selected={active}
      onClick={onClose} // always close on navigation
      sx={{ "&.Mui-selected": { bgcolor: "action.selected" } }}
    >
      <ListItemIcon>{item.icon}</ListItemIcon>
      <ListItemText primary={item.label} />
    </ListItemButton>
  );
}

export function SideBar({
  open,
  onClose,
  items,
  header,
  footer,
  width = DEFAULT_WIDTH,
  anchor = "left",
}: SideBarProps) {
  const content = (
    <Box sx={{ width }} role="navigation">
      {/* space under the fixed AppBar */}
      <Toolbar />
      {header}
      <List>
        {items.map((it) => (
          <NavRow key={it.to} item={it} onClose={onClose} />
        ))}
      </List>
      {footer && (
        <>
          <Divider />
          <Box sx={{ p: 2 }}>{footer}</Box>
        </>
      )}
    </Box>
  );

  return (
    <Drawer
      anchor={anchor}
      variant="temporary" // <-- always temporary (overlay), even on desktop
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{ "& .MuiDrawer-paper": { width, boxSizing: "border-box" } }}
    >
      {content}
    </Drawer>
  );
}

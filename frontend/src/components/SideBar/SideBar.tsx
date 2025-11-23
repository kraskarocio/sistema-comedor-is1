import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import * as React from 'react';

import { UserRole } from '@/common/constants';

import { TOPBAR_CONFIG_BY_ROLE } from '../TopBar/constants';

export type NavItem = {
  label: string;
  to: string;
  icon: React.ReactElement;
};

type SideBarProps = {
  open: boolean;
  onClose: () => void;
  role: UserRole;
};

export function SideBar({ open, onClose, role }: SideBarProps) {
  const { links } = TOPBAR_CONFIG_BY_ROLE[role] || TOPBAR_CONFIG_BY_ROLE.ROLE_USER;

  return (
    <Drawer
      variant="temporary"
      open={open}
      onClose={onClose}
      sx={{ '& .MuiDrawer-paper': { boxSizing: 'border-box' } }}
    >
      <Box sx={{ width: '100%', maxWidth: 360, bgcolor: 'background.paper' }}>
        <List>
          {links.map((link) => (
            <ListItem disablePadding>
              <ListItemButton href={link.path}>
                <ListItemIcon>{link.icon}</ListItemIcon>
                <ListItemText primary={link.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>
    </Drawer>
  );
}

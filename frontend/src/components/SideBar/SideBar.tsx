import LogoutIcon from '@mui/icons-material/Logout';
import {
  Box,
  Divider,
  Drawer,
  Link,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
} from '@mui/material';
import * as React from 'react';

import { UserRole } from '@/common/constants';
import { theme } from '@/config/theme';
import { useToken } from '@/services/TokenContext';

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
  const [, setToken] = useToken();
  const { links } = TOPBAR_CONFIG_BY_ROLE[role] || TOPBAR_CONFIG_BY_ROLE.ROLE_USER;

  const logOut = () => {
    setToken({ state: 'LOGGED_OUT' });
  };

  return (
    <Drawer
      variant="temporary"
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          boxSizing: 'border-box',
          backgroundColor: theme.palette.background.paper,
          display: 'flex',
          flexDirection: 'column',
          width: 280,
        },
      }}
    >
      <Toolbar />
      <Box sx={{ width: '100%', maxWidth: 360, flexGrow: 1 }}>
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
      <Divider />
      <Box>
        <List>
          <ListItem disablePadding>
            <ListItemButton component={Link} href="/login" onClick={logOut}>
              <ListItemIcon>
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText primary="Log out" />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Drawer>
  );
}

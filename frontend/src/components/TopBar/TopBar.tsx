import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import { AppBar, Box, Button, IconButton, Toolbar, Typography } from '@mui/material';
import { useMediaQuery } from '@mui/material';
import { Link } from 'wouter';

import { UserRole } from '@/common/constants';
import { theme } from '@/config/theme';
import { useToken } from '@/services/TokenContext';

import { TOPBAR_CONFIG_BY_ROLE } from './constants';

interface TopBarProps {
  titleTopBar?: string;
  role: UserRole;
  onMenuClick?: () => void;
}

export const TopBar = ({ titleTopBar, role, onMenuClick }: TopBarProps) => {
  const [, setToken] = useToken();
  const { title, links } = TOPBAR_CONFIG_BY_ROLE[role] || TOPBAR_CONFIG_BY_ROLE.ROLE_USER;

  const logOut = () => {
    setToken({ state: 'LOGGED_OUT' });
  };

  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <AppBar
      position="sticky"
      sx={{
        backgroundColor: '#000000',
        backdropFilter: 'blur(8px)',
        boxShadow: 'none',
        zIndex: theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {isMobile && (
            <IconButton edge="start" color="inherit" aria-label="open navigation" onClick={onMenuClick} sx={{ mr: 2 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Typography
            variant="h6"
            sx={{
              fontWeight: 'bold',
              color: theme.palette.turquoise.contrastText,
            }}
          >
            {titleTopBar || title}
          </Typography>
        </Box>

        {!isMobile && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {links.map((link) => (
              <Button
                key={link.label}
                component={Link}
                href={link.path}
                startIcon={link.icon}
                sx={{
                  color: theme.palette.turquoise.contrastText,
                  textTransform: 'none',
                  fontWeight: 500,
                  '&:hover': {
                    color: theme.palette.turquoise.light,
                  },
                }}
              >
                {link.label}
              </Button>
            ))}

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
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

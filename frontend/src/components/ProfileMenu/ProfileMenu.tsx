/* import { AccountCircle, Logout, Settings } from '@mui/icons-material';
import { Avatar, IconButton, ListItemIcon, Menu, MenuItem } from '@mui/material';
import { useState } from 'react';
import { useLocation } from 'wouter';

import { USER_ROLES, type UserRole } from '@/common/constants';
import { theme } from '@/config/theme';
// import { useUser } from '@/hooks/useUser';
import { useToken } from '@/services/TokenContext';

interface ProfileMenuProps {
  role?: UserRole;
}

export const ProfileMenu = ({ role }: ProfileMenuProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const [, setToken] = useToken();
  const [, navigate] = useLocation();
  // const { data: user, isLoading } = useUser();
  
  const isUserRole = role === USER_ROLES.USER || !role;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleProfileClick = () => {
    navigate('/profile');
    handleClose();
  };

  const handleSettingsClick = () => {
    navigate('/profile/settings');
    handleClose();
  };

  const handleLogout = () => {
    setToken({ state: 'LOGGED_OUT' });
    navigate('/login');
    handleClose();
  };

  if (isLoading || !user) {
    return (
      <IconButton
        size="small"
        sx={{
          color: theme.palette.turquoise.contrastText,
          cursor: 'pointer',
        }}
        disabled
      >
        <Avatar
          sx={{
            width: 40,
            height: 40,
            backgroundColor: theme.palette.turquoise.main,
          }}
        >
          ?
        </Avatar>
      </IconButton>
    );
  }

  return (
    <>
      <IconButton
        id="profile-button"
        aria-controls={open ? 'profile-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        onClick={handleClick}
        size="small"
        sx={{
          p: 0,
          '&:hover': {
            opacity: 0.8,
          },
        }}
      >
        <Avatar
          alt={user.username}
          src={user.imageUrl}
          sx={{
            width: 40,
            height: 40,
            backgroundColor: theme.palette.turquoise.main,
            cursor: 'pointer',
            border: `2px solid ${theme.palette.turquoise.contrastText}`,
          }}
        >
          {user.username?.charAt(0).toUpperCase()}
        </Avatar>
      </IconButton>

      <Menu
        id="profile-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        onClick={handleClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.15))',
            mt: 1.5,
            '& .MuiAvatar-root': {
              width: 32,
              height: 32,
              ml: -0.5,
              mr: 1,
            },
            '&::before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: 'background.paper',
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {isUserRole && (
          <>
            <MenuItem onClick={handleProfileClick}>
              <ListItemIcon>
                <AccountCircle fontSize="small" sx={{ color: theme.palette.turquoise.main }} />
              </ListItemIcon>
              Ver perfil
            </MenuItem>

            <MenuItem onClick={handleSettingsClick}>
              <ListItemIcon>
                <Settings fontSize="small" sx={{ color: theme.palette.turquoise.main }} />
              </ListItemIcon>
              Configuración
            </MenuItem>
          </>
        )}

        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <Logout fontSize="small" sx={{ color: '#d32f2f' }} />
          </ListItemIcon>
          Cerrar sesión
        </MenuItem>
      </Menu>
    </>
  );
};
 */
import LogoutIcon from '@mui/icons-material/Logout';
import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material';
import { Link } from 'wouter';

import { UserRole } from '@/common/constants';
import { theme } from '@/config/theme';
import { useToken } from '@/services/TokenContext';

interface TopbarLink {
  label: string;
  path: string;
}

interface TopbarConfig {
  title: string;
  links: TopbarLink[];
}

const topbarConfigByRole: Record<UserRole, TopbarConfig> = {
  ROLE_ADMIN: {
    title: 'Admin',
    links: [
      { label: 'Add New Employee', path: '/admin/employees/add' },
      { label: 'Add New Combo', path: '/admin/combos/add' },
      { label: 'Add New Ingredient', path: '/admin/ingredients/add' },
      { label: 'Add New Product', path: '/admin/products/add' },
      { label: 'Add New Promotion', path: '/admin/promotions/add' },
      { label: 'Add New Category', path: '/admin/categories/add' },
    ],
  },
  ROLE_EMPLOYEE: {
    title: 'Employee',
    links: [{ label: 'Orders', path: '/employee/orders' }],
  },
  ROLE_USER: {
    title: 'User',
    links: [],
  },
};

interface TopBarProps {
  role: UserRole;
}

export const TopBar = ({ role }: TopBarProps) => {
  const [, setToken] = useToken();
  const { title, links } = topbarConfigByRole[role] || topbarConfigByRole.ROLE_USER;

  const logOut = () => {
    setToken({ state: 'LOGGED_OUT' });
  };

  return (
    <AppBar
      position="static"
      sx={{
        backgroundColor: 'rgba(0, 0, 0)',
        backdropFilter: 'blur(8px)',
        boxShadow: 'none',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 'bold',
            color: theme.palette.turquoise.contrastText,
          }}
        >
          {title}
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {links.map((link) => (
            <Button
              key={link.label}
              component={Link}
              href={link.path}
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
      </Toolbar>
    </AppBar>
  );
};

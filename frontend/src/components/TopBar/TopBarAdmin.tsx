import LogoutIcon from '@mui/icons-material/Logout';
import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material';
import { Link } from 'wouter';

import { theme } from '@/config/theme';
import { useToken } from '@/services/TokenContext';

const topbarLinks = [
  { label: 'Add New Employee', path: '/admin/employees/add' },
  { label: 'Add New Combo', path: '/admin/combos/add' },
  { label: 'Add New Ingredient', path: '/admin/ingredients/add' },
  { label: 'Add New Product', path: '/admin/products/add' },
];

export const TopBarAdmin = () => {
  const [, setToken] = useToken();

  const logOut = () => {
    // localStorage.removeItem(TOKEN_STORAGE_KEY);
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
          Admin
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {topbarLinks.map((link) => (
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

import { Box, Button, Container, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import { Link } from 'wouter';

import { theme } from '@/config/theme';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

const adminLinks = [
  { label: 'Ingredients', path: '/admin/ingredients' },
  { label: 'Products', path: '/admin/products' },
  { label: 'Combos', path: '/admin/combos' },
  { label: 'Categories', path: '/admin/categories' },
  { label: 'Employees', path: '/admin/employees' },
  { label: 'Promotions', path: '/admin/promotions' },
];

export const MainAdminScreen = () => {
  return (
    <CommonAdminLayout>
      <Container
        maxWidth="md"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          py: 6,
        }}
      >
        <Box flexDirection={'column'} display={'flex'} alignItems={'center'}>
          <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: theme.palette.turquoise.contrastText }}>
            Welcome, Admin!
          </Typography>

          <Typography variant="subtitle1" sx={{ color: theme.palette.turquoise.light, mb: 4 }}>
            Manage your store with the options below
          </Typography>
        </Box>
        <Grid container spacing={2} padding={4}>
          {adminLinks.map((link) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={link.label}>
              <Button
                fullWidth
                variant="contained"
                component={Link}
                href={link.path}
                sx={{
                  py: 3,
                  borderRadius: 3,
                  fontWeight: 600,
                  backgroundColor: theme.palette.turquoise.main,
                  color: theme.palette.turquoise.contrastText,
                  '&:hover': {
                    backgroundColor: theme.palette.turquoise.dark,
                  },
                }}
              >
                {link.label}
              </Button>
            </Grid>
          ))}
        </Grid>
      </Container>
    </CommonAdminLayout>
  );
};

import { Grid } from '@mui/material';
import { useLocation } from 'wouter';

import { ButtonStyled } from '@/common/styles';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

const adminLinks = [
  { label: 'Ingredients', path: '/admin/ingredients' },
  { label: 'Products', path: '/admin/products' },
  { label: 'Combos', path: '/admin/combos' },
  { label: 'Employees', path: '/admin/employees' },
];

export const MainAdminScreen = () => {
  const [, setLocation] = useLocation();

  return (
    <CommonAdminLayout>
      <Grid container spacing={2} padding={4}>
        {adminLinks.map(({ label, path }) => (
          <Grid size={4} key={path} component="div">
            <ButtonStyled
              variant="contained"
              fullWidth
              onClick={() => setLocation(path)}
              sx={{ height: '100px', fontSize: '1.2rem' }}
            >
              {label}
            </ButtonStyled>
          </Grid>
        ))}
      </Grid>
    </CommonAdminLayout>
  );
};

import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Box, Button, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import { useState } from 'react';
import { useLocation } from 'wouter';

import { ProductsTable } from '@/components/ProductsTable/ProductsTable';
import { theme } from '@/config/theme';
import { ScreenAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

export function ProductAdminScreen() {
  const [, navigate] = useLocation();
  const [refetchFn, setRefetchFn] = useState<() => void>(() => () => {});
  const [loading, setLoading] = useState(false);

  const handleAddProduct = () => {
    navigate('/admin/products/add');
  };

  return (
    <>
      <ScreenAdminLayout>
        <Paper
          elevation={6}
          sx={{
            width: '100%',
            borderRadius: 4,
            p: 4,
            backdropFilter: 'blur(8px)',
          }}
        >
          <Box mb={4} display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.main }}>
                Products Manager
              </Typography>
              <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary }}>
                View, edit or delete products below
              </Typography>
            </Box>
            <Box display={'flex'} gap={'15px'}>
              <Tooltip title="Refresh">
                <span>
                  <IconButton onClick={() => refetchFn()} disabled={loading}>
                    <RefreshIcon />
                  </IconButton>
                </span>
              </Tooltip>

              <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddProduct}>
                New product
              </Button>
            </Box>
          </Box>
          <ProductsTable
            onRefetch={(fn, isLoading) => {
              setRefetchFn(() => fn);
              setLoading(isLoading);
            }}
          />
        </Paper>
      </ScreenAdminLayout>
    </>
  );
}

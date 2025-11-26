import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Box, Button, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import { useState } from 'react';
import { useLocation } from 'wouter';

import { CombosTable } from '@/components/ComboTable/ComboTable';
import { theme } from '@/config/theme';
import { ScreenAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

export function ComboAdminScreen() {
  const [, navigate] = useLocation();
  const [refetchFn, setRefetchFn] = useState<() => void>(() => () => {});
  const [loading, setLoading] = useState(false);

  const handleAddProduct = () => {
    navigate('/admin/combos/add');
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
                Combos Manager
              </Typography>
              <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary }}>
                View, edit or delete combos below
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
                New combo
              </Button>
            </Box>
          </Box>

          <CombosTable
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

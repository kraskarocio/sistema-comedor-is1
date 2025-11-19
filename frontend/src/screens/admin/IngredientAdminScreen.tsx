import { Box, Paper, Typography } from '@mui/material';

import { IngredientTable } from '@/components/IngredientTable/IngredientTable';
import { theme } from '@/config/theme';
import { ScreenAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

export function IngredientAdminScreen() {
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
          <Box textAlign="center" mb={4}>
            <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.main }}>
              Ingredients Manager
            </Typography>
            <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary }}>
              View, edit or delete ingredients below
            </Typography>
          </Box>

          <IngredientTable />
        </Paper>
      </ScreenAdminLayout>
    </>
  );
}

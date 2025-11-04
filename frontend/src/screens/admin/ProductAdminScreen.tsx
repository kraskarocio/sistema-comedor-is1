import { Box, Paper, Typography } from '@mui/material';

import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { ProductsTable } from '@/components/ProductsTable/ProductsTable';
import { theme } from '@/config/theme';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { ScreenAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

export function ProductAdminScreen() {
  const { snackbar, handleClose } = useFeedbackSnackbar();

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
              Products Manager
            </Typography>
            <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary }}>
              View, edit or delete products below
            </Typography>
          </Box>
          <ProductsTable />
        </Paper>
      </ScreenAdminLayout>

      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </>
  );
}

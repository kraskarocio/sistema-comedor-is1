import { Box, Paper, Typography } from '@mui/material';

import { TableOrders } from '@/components/TableOrders/TableOrders';
import { theme } from '@/config/theme';
import { ScreenEmployeeLayout } from '@/layouts/CommonEmployeeLayout/CommonEmployeeLayout';

export function MainEmployeeScreen() {
  return (
    <ScreenEmployeeLayout>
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
            Orders
          </Typography>
          <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary }}>
            View and edit the order status below
          </Typography>
        </Box>
        <TableOrders />
      </Paper>
    </ScreenEmployeeLayout>
  );
}

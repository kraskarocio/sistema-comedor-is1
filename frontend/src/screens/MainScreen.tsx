import { Box, CircularProgress, Typography } from '@mui/material';

import { CommonLayout } from '@/components/CommonLayout/CommonLayout';

export const MainScreen = () => {
  return (
    <CommonLayout>
      <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="80vh" gap={2}>
        <CircularProgress size={60} thickness={5} color="primary" />
        <Typography variant="h6" color="text.secondary">
          Loading, please wait...
        </Typography>
      </Box>
    </CommonLayout>
  );
};

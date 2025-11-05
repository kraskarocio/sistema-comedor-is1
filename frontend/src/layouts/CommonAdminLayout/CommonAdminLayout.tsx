import { Box } from '@mui/material';

import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { TopBarAdmin } from '@/components/TopBar/TopBarAdmin';
import { theme } from '@/config/theme';

export const CommonAdminLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <Box sx={{ minHeight: '100vh', background: theme.palette.turquoise.gradientDark }}>
      <TopBarAdmin />
      <ErrorBoundary>{children}</ErrorBoundary>
    </Box>
  );
};

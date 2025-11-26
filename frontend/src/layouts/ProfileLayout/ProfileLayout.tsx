import { Box } from '@mui/material';

import { TopBar } from '@/components/TopBar/TopBar';
import { theme } from '@/config/theme';
import { useDecodedToken } from '@/services/TokenContext';
import { UserRole } from '@/common/constants';

export const ProfileLayout = ({ children }: React.PropsWithChildren) => {
  const decodedToken = useDecodedToken();
  const role = (decodedToken?.role as UserRole) || UserRole.USER;

  return (
    <Box sx={{ minHeight: '100vh', background: theme.palette.turquoise.gradientDark }}>
      <TopBar role={role} />
      <Box sx={{ py: 4 }}>{children}</Box>
    </Box>
  );
};

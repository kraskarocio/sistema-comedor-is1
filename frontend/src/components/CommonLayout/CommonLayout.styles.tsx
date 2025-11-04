import { Box } from '@mui/material';
import styled from 'styled-components';

import { theme } from '@/config/theme';

export const ContainerBox = styled(Box)`
  min-height: 100vh;
  background: ${theme.palette.turquoise.gradient};
  display: flex;
  align-items: center;
  justify-content: center;
`;

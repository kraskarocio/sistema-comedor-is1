import { Box } from '@mui/material';
import styled from 'styled-components';

import { theme } from '@/config/theme';

export const BoxForModal = styled(Box)`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: ${theme.palette.brand.dark};
  box-shadow: 24;
  padding: 32px;
  border-radius: 16px;
  min-width: 300px;
`;

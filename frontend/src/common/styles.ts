import { Box } from '@mui/material';
import styled from 'styled-components';

import { theme } from '@/config/theme';

export const BoxForModal = styled(Box)`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 40%;
  background-color: ${theme.palette.brand.dark};
  border: 2px solid #000;
  border-radius: 20px;
  box-shadow: 24;
  padding: 32px;
  gap: 1.5rem;
  display: flex;
  flex-direction: column;
`;

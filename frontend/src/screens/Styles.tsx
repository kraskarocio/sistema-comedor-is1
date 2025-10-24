import { Box, alpha } from '@mui/material';
import styled from 'styled-components';

import { theme } from '@/config/theme';

export const CommonBox = styled(Box)`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  @media (min-width: 600px) {
    width: 80%;
  }

  @media (min-width: 900px) {
    width: 70%;
  }

  @media (min-width: 1200px) {
    width: 50%;
  }

  @media (min-width: 1536px) {
    width: 40%;
  }
`;
const dark = theme.palette.brand.light;
export const CardBox = styled(Box)`
  display: flex;
  flex-direction: column;
  background-color: ${alpha(theme.palette.brand.light, 0.15)};
  gap: 1.5rem;
  border-radius: 20px;
  padding: 30px;
  width: 100%; /* xs */

  @media (min-width: 600px) {
    width: 90%;
  }

  @media (min-width: 900px) {
    width: 70%;
  }

  @media (min-width: 1200px) {
    width: 50%;
  }

  @media (min-width: 1536px) {
    width: 40%;
  }
`;

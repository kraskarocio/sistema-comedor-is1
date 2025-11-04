import { Box, Button } from '@mui/material';
import { styled } from '@mui/material/styles';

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

export const ButtonStyled = styled(Button)`
  width: 100%;
  margin-top: 24px;
  margin-bottom: 16px;
  padding: 10px 0;
  font-weight: bold;
  text-transform: none;
  background-color: ${({ theme }) => theme.palette.turquoise.main};
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.15);
  transition: all 0.2s ease-in-out;

  &:hover {
    background-color: ${({ theme }) => theme.palette.turquoise.dark};
  }
`;

export const BoxContainer = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

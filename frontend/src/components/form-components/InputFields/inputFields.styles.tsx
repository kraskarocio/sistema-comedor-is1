/* eslint-disable react-refresh/only-export-components */
import { Box } from '@mui/material';
import { SxProps, Theme } from '@mui/material/styles';
import styled from 'styled-components';

export const BoxIcon = styled(Box)`
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const commonFieldSx: SxProps<Theme> = (theme) => ({
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: theme.palette.turquoise.light,
    },
    '&:hover fieldset': {
      borderColor: theme.palette.turquoise.main,
    },
    '&.Mui-focused fieldset': {
      borderColor: theme.palette.turquoise.dark,
    },
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: theme.palette.turquoise.dark,
  },
});

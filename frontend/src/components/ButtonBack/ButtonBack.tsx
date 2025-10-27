import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { useLocation } from 'wouter';

import { ButtonStyled } from '@/common/styles';

interface ButtonBackProps {
  to: string;
  label?: string;
}

export function ButtonBack({ to, label = 'Back' }: ButtonBackProps) {
  const [_, setLocation] = useLocation();

  return (
    <ButtonStyled variant="contained" onClick={() => setLocation(to)} startIcon={<ArrowBackIosIcon />}>
      {label}
    </ButtonStyled>
  );
}

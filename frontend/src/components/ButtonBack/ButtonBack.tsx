import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { useLocation } from 'wouter';

import { ButtonStyled } from '@/common/styles';

interface ButtonBackProps {
  to: string;
  label?: string;
  style?: any;
}

export function ButtonBack({ to, label = 'Back', style }: ButtonBackProps) {
  const [, setLocation] = useLocation();

  return (
    <ButtonStyled style={style} variant="contained" onClick={() => setLocation(to)} startIcon={<ArrowBackIosIcon />}>
      {label}
    </ButtonStyled>
  );
}

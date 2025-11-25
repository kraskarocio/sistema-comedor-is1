import { Box, Typography } from '@mui/material';

type Props = {
  errors: Array<{
    message: string;
  }>;
};

export const ErrorContainer = ({ errors }: Props) => {
  if (errors.length === 0) {
    return null;
  }

  return (
    <Box alignSelf={'flex-start'}>
      <Typography color="error" variant="body2">
        {errors[0].message}
      </Typography>
    </Box>
  );
};

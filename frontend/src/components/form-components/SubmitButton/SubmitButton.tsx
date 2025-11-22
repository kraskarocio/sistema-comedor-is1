import { CircularProgress } from '@mui/material';

import { ButtonStyled } from '@/common/styles';
import { useFormContext } from '@/config/form-context';

export const SubmitButton = ({ submitLabel, isLoading }: { submitLabel: string; isLoading: boolean }) => {
  const form = useFormContext();

  return (
    <form.Subscribe
      selector={(state) => [state.canSubmit, state.isSubmitting, state.values]}
      children={([canSubmit, isSubmitting, values, errors]) => {
        console.log({ canSubmit, isSubmitting, values, errors });
        const loading = isSubmitting || isLoading;
        return (
          <ButtonStyled
            fullWidth
            variant="contained"
            type="submit"
            disabled={!canSubmit || !!loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {loading ? 'Loading...' : submitLabel}
          </ButtonStyled>
        );
      }}
    />
  );
};

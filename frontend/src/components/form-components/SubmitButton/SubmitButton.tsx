import { Button } from '@mui/material';

import { useFormContext } from '@/config/form-context';

export const SubmitButton = () => {
  const form = useFormContext();

  return (
    <form.Subscribe
      selector={(state) => [state.canSubmit, state.isSubmitting, state.values, state.errors]}
      children={([canSubmit, isSubmitting, values, errors]) => {
        console.log({ canSubmit, isSubmitting, values, errors });
        return (
          <Button
            type="submit"
            disabled={!canSubmit}
            sx={{
              color: 'white',
              fontWeight: 'bold',
              backgroundColor: '#29c4b5',
              borderRadius: '10px',
              padding: '10px 0',
            }}
          >
            {isSubmitting ? '...' : 'Submit'}
          </Button>
        );
      }}
    />
  );
};

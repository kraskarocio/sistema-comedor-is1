import { Button } from '@mui/material';

import { useFormContext } from '@/config/form-context';

export const SubmitButton = () => {
  const form = useFormContext();

  return (
    <form.Subscribe
      selector={(state) => [state.canSubmit, state.isSubmitting, state.values]}
      children={([canSubmit, isSubmitting, errors, values]) => {
        console.log(canSubmit, isSubmitting, errors, values);

        return (
          <Button
            type="submit"
            disabled={!canSubmit}
            sx={{
              color: '#ffffff',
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

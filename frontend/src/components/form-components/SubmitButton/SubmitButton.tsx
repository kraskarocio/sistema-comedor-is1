import { ButtonStyled } from '@/common/styles';
import { useFormContext } from '@/config/form-context';

export const SubmitButton = () => {
  const form = useFormContext();

  return (
    <form.Subscribe
      selector={(state) => [state.canSubmit, state.isSubmitting, state.values]}
      children={([canSubmit, isSubmitting, values, errors]) => {
        console.log({ canSubmit, isSubmitting, values, errors });

        return (
          <ButtonStyled
            type="submit"
            disabled={!canSubmit}
            sx={{
              padding: '10px 0',
            }}
          >
            {isSubmitting ? '...' : 'Submit'}
          </ButtonStyled>
        );
      }}
    />
  );
};

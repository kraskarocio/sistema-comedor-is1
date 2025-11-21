import { ButtonStyled } from '@/common/styles';
import { useFormContext } from '@/config/form-context';

export const SubmitButton = ({ submitLabel }: { submitLabel: string }) => {
  const form = useFormContext();

  return (
    <form.Subscribe
      selector={(state) => [state.canSubmit, state.isSubmitting, state.values]}
      children={([canSubmit, isSubmitting, values, errors]) => {
        console.log({ canSubmit, isSubmitting, values, errors });

        return (
          <ButtonStyled fullWidth variant="contained" type="submit" disabled={!canSubmit}>
            {isSubmitting ? '...' : submitLabel}
          </ButtonStyled>
        );
      }}
    />
  );
};

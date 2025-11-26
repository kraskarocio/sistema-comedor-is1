import { Stack } from '@mui/material';
import React from 'react';

import { ErrorContainer } from '@/components/form-components/ErrorContainer/ErrorContainer';
import { SubmitButton } from '@/components/form-components/SubmitButton/SubmitButton';
import { useFormContext } from '@/config/form-context';

export const FormContainer = ({
  extraError = null,
  submitLabel = 'Submit',
  isLoading = false,
  children,
}: React.PropsWithChildren<{
  extraError?: Error | null;
  isLoading?: boolean;
  submitLabel?: string;
}>) => {
  const form = useFormContext();

  return (
    <form
      onSubmit={(e) => {
        e.stopPropagation();
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <Stack spacing={2} paddingBottom={'1rem'}>
        {children}
        {extraError && <ErrorContainer errors={[extraError]} />}
        <SubmitButton submitLabel={submitLabel} isLoading={isLoading} />
      </Stack>
    </form>
  );
};

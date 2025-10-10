import React from "react";
import { ErrorContainer } from "@/components/form-components/ErrorContainer/ErrorContainer";
import { SubmitButton } from "@/components/form-components/SubmitButton/SubmitButton";
import { useFormContext } from "@/config/form-context";

import { Stack } from "@mui/material";

export const FormContainer = ({ extraError, children }: React.PropsWithChildren<{ extraError: Error | null }>) => {
  const form = useFormContext();

  return (
    <form
      onSubmit={(e) => {
        e.stopPropagation();
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <Stack spacing={2}>
        {children}
        {extraError && <ErrorContainer errors={[extraError]} />}
        <SubmitButton />
      </Stack>
    </form>
  );
};

import { Container } from '@mui/material';
import * as React from 'react';
import { useLocation } from 'wouter';

import IngredientAddForm from '../components/IngredientAddForm/IngredientAddForm';
import type { IngredientInput } from '../models/Ingredient';
import { createIngredientReq } from '../services/IngredientServices';
import { useAccessTokenGetter, useHandleResponse } from '../services/TokenContext';

// TODO: Adjust to DB limits
const NAME_MAX = 100;
const DESC_MAX = 500;

type FieldErrors = Partial<Record<keyof IngredientInput, string>>;

function validate(input: IngredientInput): FieldErrors {
  const e: FieldErrors = {};
  const name = input.name?.trim() ?? '';
  const description = input.description?.trim() ?? '';
  const stock = input.stock;

  if (!name) e.name = 'Name is required.';
  else if (name.length > NAME_MAX) e.name = `Max ${NAME_MAX} characters.`;

  if (!description) e.description = 'Description is required.';
  else if (description.length > DESC_MAX) e.description = `Max ${DESC_MAX} characters.`;

  if (stock === null || stock === undefined || Number.isNaN(stock)) {
    e.stock = 'Stock is required.';
  } else if (!Number.isInteger(stock)) {
    e.stock = 'Stock must be an integer.';
  } else if (stock < 0) {
    e.stock = 'Stock cannot be negative.';
  }

  return e;
}

export default function AdminIngredientAddScreen() {
  const [, navigate] = useLocation();
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [serverError, setServerError] = React.useState<string | undefined>();
  const [submitting, setSubmitting] = React.useState(false);

  const goToList = React.useCallback(() => {
    navigate('/admin/ingredients', { replace: true });
  }, [navigate]);

  const handleSubmit = async (values: IngredientInput) => {
    setServerError(undefined);
    const clientErrors = validate(values);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    try {
      const token1 = await getAccessToken();
      let res = await createIngredientReq(values, token1);

      if (res.status === 409) {
        setErrors((e) => ({ ...e, name: 'An ingredient with this name already exists.' }));
        return;
      }

      try {
        await handleResponse(res, (json) => json);
        goToList();
        return;
      } catch (err: unknown) {
        if (!(err instanceof Error) || err.message !== 'Attempting token refresh') {
          throw err;
        }
        const token2 = await getAccessToken();
        res = await createIngredientReq(values, token2);

        if (res.status === 409) {
          setErrors((e) => ({ ...e, name: 'An ingredient with this name already exists.' }));
          return;
        }

        await handleResponse(res, (json) => json);
        goToList();
        return;
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setServerError(err?.message ?? 'Unexpected error. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <IngredientAddForm
        onSubmit={handleSubmit}
        onCancel={goToList}
        errors={errors}
        submitting={submitting}
        serverError={serverError}
      />
    </Container>
  );
}

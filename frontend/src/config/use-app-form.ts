import { createFormHook } from '@tanstack/react-form';

import { FormContainer } from '@/components/form-components/FormContainer/FormContainer';
import {
  CardCVVField,
  CardExpiryField,
  CardNumberField,
  ImageField,
  NumberField,
  PasswordField,
  PriceField,
  TextField,
} from '@/components/form-components/InputFields/InputFields';
import { SubmitButton } from '@/components/form-components/SubmitButton/SubmitButton';
import { fieldContext, formContext } from '@/config/form-context';

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField,
    PasswordField,
    NumberField,
    ImageField,
    PriceField,
    CardNumberField,
    CardExpiryField,
    CardCVVField,
  },
  formComponents: {
    FormContainer,
    SubmitButton,
  },
});

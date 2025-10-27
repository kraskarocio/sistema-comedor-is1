import { useState } from 'react';

import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { useIngredientCreate } from '@/services/IngredientService';

import IngredientForm from '../../components/IngredientForm/IngredientForm';
import { CardBox, CommonBox } from '../Styles';

export default function AdminIngredientAddScreen() {
  const { mutate, error } = useIngredientCreate();
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  return (
    <CommonAdminLayout>
      <ButtonBack to="/admin/ingredients" />
      <CommonBox style={{ padding: '2rem 0', minHeight: 'auto' }}>
        <CardBox>
          <IngredientForm
            mode="create"
            title="Add ingredient"
            onSubmit={(data) => {
              mutate(data, {
                onSuccess: () => {
                  setShowSuccess(true);
                  setTimeout(() => setShowSuccess(false), 5000);
                },
                onError: () => {
                  setShowError(true);
                  setTimeout(() => setShowError(false), 5000);
                },
              });
            }}
            submitError={error}
          />
        </CardBox>
      </CommonBox>
      <FeedbackSnackbar
        open={showSuccess}
        message="Ingredient created successfully."
        severity="success"
        onClose={() => setShowSuccess(false)}
      />

      <FeedbackSnackbar
        open={showError}
        message="Something went wrong. Please try again."
        severity="error"
        onClose={() => setShowError(false)}
      />
    </CommonAdminLayout>
  );
}

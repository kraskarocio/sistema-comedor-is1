import { useState } from 'react';

import { BoxForModal } from '@/common/styles';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import IngredientForm from '@/components/IngredientForm/IngredientForm';
import { Ingredient } from '@/models/Ingredients';
import { useIngredientUpdate } from '@/services/IngredientService';

export function IngredientEditAdminScreen({ item, onClose }: { item: Ingredient; onClose: () => void }) {
  const { mutate, error } = useIngredientUpdate();
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const SNACKBAR_DURATION_MS = 5000;

  return (
    <>
      <BoxForModal>
        <IngredientForm
          mode="edit"
          title="Edit ingredient"
          onSubmit={(data) => {
            mutate(data, {
              onSuccess: () => {
                setShowSuccess(true);
                setTimeout(() => {
                  setShowSuccess(false);
                  onClose();
                }, SNACKBAR_DURATION_MS);
              },
              onError: () => {
                setShowError(true);
                setTimeout(() => setShowError(false), SNACKBAR_DURATION_MS);
              },
            });
          }}
          submitError={error}
          initialData={item}
        />
      </BoxForModal>
      <FeedbackSnackbar
        open={showSuccess}
        message="Ingredient updated successfully."
        severity="success"
        onClose={() => setShowSuccess(false)}
      />

      <FeedbackSnackbar
        open={showError}
        message="Something went wrong. Please try again."
        severity="error"
        onClose={() => setShowError(false)}
      />
    </>
  );
}

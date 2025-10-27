import { useState } from 'react';

import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { FormCombo } from '@/components/FormCombo/FormCombo';
import { Combo } from '@/models/Combo';
import { useComboUpdate } from '@/services/ComboServices';

import { BoxForModal } from '@/common/styles';

export function ComboEditAdminScreen({ item, onClose }: { item: Combo; onClose: () => void }) {
  const { mutate, error } = useComboUpdate();
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const SNACKBAR_DURATION_MS = 5000;

  return (
    <>
      <BoxForModal>
        <FormCombo
          title="Edit combo"
          mode="edit"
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
        message="Combo updated successfully."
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

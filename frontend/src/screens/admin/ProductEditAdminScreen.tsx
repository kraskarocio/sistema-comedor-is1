import { useState } from 'react';

import { BoxForModal } from '@/common/styles';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { FormProduct } from '@/components/FormProduct/FormProduct';
import { Product } from '@/models/Product';
import { useProductUpdate } from '@/services/ProductServices';

export function ProductEditAdminScreen({ item, onClose }: { item: Product; onClose: () => void }) {
  const { mutate, error } = useProductUpdate();
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const SNACKBAR_DURATION_MS = 5000;

  return (
    <>
      <BoxForModal>
        <FormProduct
          title="Edit product"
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
        message="Product updated successfully."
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

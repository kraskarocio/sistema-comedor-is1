import { useRef } from 'react';

import { FormRef } from '@/common/constants';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { FormCombo } from '@/components/FormCombo/FormCombo';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { ComboCreate } from '@/models/Combo';
import { useComboCreate } from '@/services/ComboServices';

import { CardBox, CommonBox } from '../Styles';

export function ComboCreateAdminScreen() {
  const { mutate, error } = useComboCreate();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();
  const formRef = useRef<FormRef>(null);

  const handleSubmit = (data: ComboCreate) => {
    mutate(data, {
      onSuccess: () => {
        showSnackbar('Combo created successfully.', 'success');
        formRef.current?.reset();
      },
      onError: () => {
        showSnackbar('Something went wrong. Please try again.', 'error');
      },
    });
  };

  return (
    <CommonAdminLayout>
      <ButtonBack to="/admin/combos" />
      <CommonBox style={{ padding: '2rem 0', minHeight: 'auto' }}>
        <CardBox>
          <FormCombo ref={formRef} mode="create" title="Add combo" onSubmit={handleSubmit} submitError={error} />
        </CardBox>
      </CommonBox>

      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </CommonAdminLayout>
  );
}

import { useRef } from 'react';

import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { IngredientCreate } from '@/models/Ingredients';
import { useIngredientCreate } from '@/services/IngredientService';

import IngredientForm from '../../components/IngredientForm/IngredientForm';
import { CardBox, CommonBox } from '../Styles';
import { FormRef } from '@/common/constants';

export default function AdminIngredientAddScreen() {
  const { mutate, error } = useIngredientCreate();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();
  const formRef = useRef<FormRef>(null);

  const handleSubmit = (data: IngredientCreate) => {
    mutate(data, {
      onSuccess: () => {
        showSnackbar('Ingredient created successfully.', 'success');
        formRef.current?.reset();
      },
      onError: () => showSnackbar('Something went wrong. Please try again.', 'error'),
    });
  };

  return (
    <CommonAdminLayout>
      <ButtonBack to="/admin/ingredients" />
      <CommonBox style={{ padding: '2rem 0', minHeight: 'auto' }}>
        <CardBox>
          <IngredientForm
            ref={formRef}
            mode="create"
            title="Add ingredient"
            onSubmit={handleSubmit}
            submitError={error}
          />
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

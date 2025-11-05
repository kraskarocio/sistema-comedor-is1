import { useRef } from 'react';

import { FormRef } from '@/common/constants';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { FormProduct } from '@/components/FormProduct/FormProduct';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { useProductCreate } from '@/services/ProductServices';

import { CardBox, CommonBox } from '../Styles';
import { ProductCreate } from '@/models/Product';

export function ProductCreateAdminScreen() {
  const { mutate, error } = useProductCreate();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();
  const formRef = useRef<FormRef>(null);

  const handleSubmit = (data: ProductCreate) => {
    mutate(data, {
      onSuccess: () => {
        showSnackbar('Product created successfully.', 'success');
        formRef.current?.reset?.();
      },
      onError: () => showSnackbar('Something went wrong. Please try again.', 'error'),
    });
  };

  return (
    <CommonAdminLayout>
      <ButtonBack to="/admin/products" />
      <CommonBox style={{ padding: '2rem 0', minHeight: 'auto' }}>
        <CardBox>
          <FormProduct ref={formRef} mode="create" title="Add product" onSubmit={handleSubmit} submitError={error} />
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

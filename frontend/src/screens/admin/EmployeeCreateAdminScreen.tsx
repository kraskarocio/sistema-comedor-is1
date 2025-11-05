import { useRef } from 'react';

import { FormRef } from '@/common/constants';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import FormEmployee from '@/components/FormEmployee/FormEmployee';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { EmployeeCreate } from '@/models/Employee';
import { useEmployeeCreate } from '@/services/EmployeeService';

import { CardBox, CommonBox } from '../Styles';

export function EmployeeCreateAdminScreen() {
  const { mutate, error } = useEmployeeCreate();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();
  const formRef = useRef<FormRef>(null);

  const handleSubmit = (data: EmployeeCreate) => {
    mutate(data, {
      onSuccess: () => {
        showSnackbar('Employee created successfully.', 'success');
        formRef.current?.reset();
      },
      onError: () => showSnackbar('Something went wrong. Please try again.', 'error'),
    });
  };

  return (
    <CommonAdminLayout>
      <ButtonBack to="/admin/employees" />
      <CommonBox style={{ padding: '2rem 0', minHeight: 'auto' }}>
        <CardBox>
          <FormEmployee ref={formRef} mode="create" title="Add employee" onSubmit={handleSubmit} submitError={error} />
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

import { BoxForModal } from '@/common/styles';
import FormEmployee from '@/components/FormEmployee/FormEmployee';
import { Employee, EmployeeUpdate } from '@/models/Employee';
import { useEmployeeUpdate } from '@/services/EmployeeService';

export function EmployeeEditAdminScreen({
  item,
  onClose,
  onSuccess,
  onError,
}: {
  item: Employee;
  onClose: () => void;
  onSuccess?: () => void;
  onError?: () => void;
}) {
  const { mutate, error } = useEmployeeUpdate();

  const handleSubmit = (data: EmployeeUpdate) => {
    mutate(data, {
      onSuccess: () => {
        onSuccess?.();
        onClose();
      },
      onError: () => {
        onError?.();
      },
    });
  };

  return (
    <BoxForModal>
      <FormEmployee mode="edit" title="Edit employee" initialData={item} submitError={error} onSubmit={handleSubmit} />
    </BoxForModal>
  );
}

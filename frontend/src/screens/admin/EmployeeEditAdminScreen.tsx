import { UserRole } from '@/common/constants';
import { BoxForModal } from '@/common/styles';
import FormUser from '@/components/FormUser/FormUser';
import { UserCreateResponse, UserUpdate } from '@/models/User';
import { useUserUpdate } from '@/services/UserServices';

export function EmployeeEditAdminScreen({
  item,
  onClose,
  onSuccess,
  onError,
}: {
  item: UserCreateResponse;
  onClose: () => void;
  onSuccess?: () => void;
  onError?: (err: any) => void;
}) {
  const { mutate, error } = useUserUpdate();

  const handleSubmit = (data: UserUpdate) => {
    mutate(data, {
      onSuccess: () => {
        onSuccess?.();
        onClose();
      },
      onError: (err: any) => {
        onError?.(err);
      },
    });
  };

  return (
    <BoxForModal>
      <FormUser mode="edit" initialData={item} submitError={error} onSubmit={handleSubmit} role={UserRole.EMPLOYEE} />
    </BoxForModal>
  );
}

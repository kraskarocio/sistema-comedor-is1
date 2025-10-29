import { BoxForModal } from '@/common/styles';
import { Employee, EmployeeUpdate } from '@/models/Employee';
import { Ingredient, IngredientUpdate } from '@/models/Ingredients';
import { useEmployeeUpdate } from '@/services/EmployeeService';
import { useIngredientUpdate } from '@/services/IngredientService';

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

  return <BoxForModal>Add Employee Form</BoxForModal>;
}

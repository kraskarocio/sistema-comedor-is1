import { BoxForModal } from '@/common/styles';
import { FormCombo } from '@/components/FormCombo/FormCombo';
import { Combo, ComboUpdate } from '@/models/Combo';
import { useComboUpdate } from '@/services/ComboServices';

export function ComboEditAdminScreen({
  item,
  onClose,
  onSuccess,
  onError,
}: {
  item: Combo;
  onClose: () => void;
  onSuccess?: () => void;
  onError?: () => void;
}) {
  const { mutate, error } = useComboUpdate();

  const handleSubmit = (data: ComboUpdate) => {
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
      <FormCombo mode="edit" title="Edit combo" initialData={item} submitError={error} onSubmit={handleSubmit} />
    </BoxForModal>
  );
}

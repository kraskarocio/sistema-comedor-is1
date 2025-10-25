import { FormCombo } from '@/components/FormCombo/FormCombo';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { useComboCreate } from '@/services/ComboServices';

import { CardBox, CommonBox } from '../Styles';

export function ComboAddAdminScreen() {
  const { mutate, error } = useComboCreate();

  return (
    <CommonAdminLayout>
      <CommonBox style={{ padding: '1rem 0' }}>
        <CardBox>
          <FormCombo mode="create" title="Add combo" onSubmit={mutate} submitError={error} />
        </CardBox>
      </CommonBox>
    </CommonAdminLayout>
  );
}

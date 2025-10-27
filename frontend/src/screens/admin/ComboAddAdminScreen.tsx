import { FormCombo } from '@/components/FormCombo/FormCombo';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { useComboCreate } from '@/services/ComboServices';

import { CardBox, CommonBox } from '../Styles';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';

export function ComboAddAdminScreen() {
  const { mutate, error } = useComboCreate();

  return (
    <CommonAdminLayout>
      <ButtonBack to="/admin/combos" />
      <CommonBox style={{ padding: '1rem 0', minHeight: 'auto' }}>
        <CardBox>
          <FormCombo mode="create" title="Add combo" onSubmit={mutate} submitError={error} />
        </CardBox>
      </CommonBox>
    </CommonAdminLayout>
  );
}

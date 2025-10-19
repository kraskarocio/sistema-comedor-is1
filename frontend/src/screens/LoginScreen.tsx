import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { Login } from '@/components/Login/Login';
import { useLogin } from '@/services/UserServices';

import { CardBox, CommonBox } from './Styles';

export const LoginScreen = () => {
  const { mutate, error } = useLogin();
  return (
    <CommonLayout>
      <CommonBox>
        <CardBox>
          <Login onSubmit={mutate} submitError={error} />
        </CardBox>
      </CommonBox>
    </CommonLayout>
  );
};

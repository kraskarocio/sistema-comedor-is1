import { Login } from '@/components/Login/Login';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';
import { useLogin } from '@/services/UserServices';

import { CardBox, CommonBox } from './Styles';

export const LoginScreen = () => {
  const { mutate, error } = useLogin();
  return (
    <CommonClientLayout title="Log in">
      <CommonBox>
        <CardBox>
          <Login onSubmit={mutate} submitError={error} />
        </CardBox>
      </CommonBox>
    </CommonClientLayout>
  );
};

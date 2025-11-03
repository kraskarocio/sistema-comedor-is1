import { useEffect } from 'react';
import { useLocation } from 'wouter';

import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { Login } from '@/components/Login/Login';
import { useDecodedToken, useToken } from '@/services/TokenContext';
import { useLogin } from '@/services/UserServices';

import { CardBox, CommonBox } from './Styles';

export const LoginScreen = () => {
  const { mutate, error } = useLogin();
  const [tokenState] = useToken();
  const decodedToken = useDecodedToken();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (tokenState.state === 'LOGGED_IN' && decodedToken) {
      setLocation('/');
    }
  }, [tokenState.state, decodedToken]);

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

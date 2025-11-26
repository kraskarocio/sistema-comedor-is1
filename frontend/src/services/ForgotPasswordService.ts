import { useMutation } from '@tanstack/react-query';
import { BASE_API_URL } from '@/config/app-query-client';
import { useHandleResponse } from './TokenContext';
import { PasswordResetResponseSchema } from '@/models/User';

interface PasswordResetRequest {
  email: string;
}

export function usePasswordResetRequest() {
  const handleResponse = useHandleResponse();

  return useMutation({
    mutationFn: async (data: PasswordResetRequest) => {

      const response = await fetch(`${BASE_API_URL}/password-reset/request`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      return handleResponse(response, (json) => PasswordResetResponseSchema.parse(json));
    }
  });
}
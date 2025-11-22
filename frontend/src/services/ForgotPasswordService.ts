import { useMutation } from '@tanstack/react-query';
import { BASE_API_URL } from '@/config/app-query-client';
import { handleError } from '@/common/utils';

interface PasswordResetRequest {
  email: string;
}

export function usePasswordResetRequest() {
  return useMutation({
    mutationFn: async (data: PasswordResetRequest) => {
      try {
        await fetch(`${BASE_API_URL}/password-reset/request`, {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw handleError(message);
      }
    }
  });
}
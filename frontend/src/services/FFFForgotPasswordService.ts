import { useMutation } from '@tanstack/react-query';
import { BASE_API_URL } from '@/config/app-query-client';

interface PasswordResetRequest {
  email: string;
}

function handlePasswordResetError(errorText: string, statusCode: number): Error {
  try {
    const errorJson = JSON.parse(errorText);
    if (errorJson.message) {
      return new Error(errorJson.message);
    }
  } catch (err) {
    console.warn('Failed to parse error JSON:', err);
  }

  if (statusCode === 401) {
    return new Error('Invalid or expired token.');
  }

  return new Error('Something went wrong. Please try again.');
}

export function usePasswordResetRequest() {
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

      if (!response.ok) {
        const errorText = await response.text();
        throw handlePasswordResetError(errorText, response.status);
      }

      return true;
    },
  });
}
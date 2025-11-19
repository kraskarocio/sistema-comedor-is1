import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useAccessTokenGetter } from '@/services/TokenContext';

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  name: string;
  surname: string;
  age: number;
  gender: string;
  address: string;
  imageUrl?: string;
  role: string;
}

const USER_QUERY_KEY = ['user', 'profile'];

export function useUser() {
  const getAccessToken = useAccessTokenGetter();

  const query = useQuery({
    queryKey: USER_QUERY_KEY,
    queryFn: async () => {
      const token = await getAccessToken();
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user profile');
      }

      return response.json() as Promise<UserProfile>;
    },
  });

  return query;
}

export function useUpdateUserProfile() {
  const getAccessToken = useAccessTokenGetter();
  const queryClient = useQueryClient();

  return async (updates: Partial<UserProfile>) => {
    const token = await getAccessToken();
    const response = await fetch(`${import.meta.env.VITE_API_URL}/users/profile`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      throw new Error('Failed to update user profile');
    }

    const updatedUser = (await response.json()) as UserProfile;

    // Invalidate and refetch user profile
    await queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });

    return updatedUser;
  };
}

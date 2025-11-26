/* eslint-disable react-refresh/only-export-components */
import { jwtDecode } from 'jwt-decode';
import React, { Dispatch, useCallback, useContext, useState } from 'react';

import { AuthResponse, AuthResponseSchema } from '@/models/Login';
import { useRefresh } from '@/services/UserServices';

const TOKEN_STORAGE_KEY = 'tokens';

export interface DecodedToken {
  sub: string;
  iat: number;
  exp: number;
  role: string;
}

export type TokenContextData =
  | {
      state: 'LOGGED_OUT';
    }
  | {
      state: 'REFRESHING';
      tokenPromise: Promise<AuthResponse>;
    }
  | {
      state: 'LOGGED_IN';
      tokens: AuthResponse;
    };

const TokenContext = React.createContext<[TokenContextData, Dispatch<TokenContextData>] | null>(null);

export const TokenProvider = ({ children }: React.PropsWithChildren) => {
  const [state, setInternalState] = useState<TokenContextData>(getInitialTokenState);
  const setState = useCallback(
    (state: TokenContextData) => {
      if (state.state === 'LOGGED_IN') {
        localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(state.tokens));
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
      setInternalState(state);
    },
    [setInternalState],
  );
  return <TokenContext.Provider value={[state, setState]}>{children}</TokenContext.Provider>;
};

export function useToken() {
  const context = useContext(TokenContext);
  if (context === null) {
    throw new Error('React tree should be wrapped in TokenProvider');
  }
  return context;
}

export function useAccessTokenGetter() {
  const [tokenState] = useToken();

  return async function getAccessToken() {
    switch (tokenState.state) {
      case 'LOGGED_OUT':
        throw new Error('Auth needed for service');
      case 'REFRESHING':
        return (await tokenState.tokenPromise).accessToken;
      case 'LOGGED_IN':
        return tokenState.tokens.accessToken;
      default:
        // Make the compiler check this is unreachable
        return tokenState satisfies never;
    }
  };
}

export function useDecodedToken() {
  const [tokenState] = useToken();

  if (tokenState.state === 'LOGGED_IN') {
    return jwtDecode<DecodedToken>(tokenState.tokens.accessToken);
  }
  return null;
}

export function useHandleResponse() {
  const { mutate } = useRefresh();

  return async function handleResponse<T>(response: Response, parse: (json: unknown) => T): Promise<T> {
    const { status, ok } = response;
    console.log('Response response:', response);

    if (status === 401) {
      mutate();
      throw new Error('Attempting token refresh');
    }

    if (!ok) {
      const errorText = await response.text();
      console.log('Response errorText:', errorText);
      let errorJson;
      try {
        errorJson = JSON.parse(errorText);
        console.log('ENTRA EL TRY Response errorJson:', errorJson);
      } catch {
        console.log('ENTRA AL CATCH:', errorJson);
        errorJson = { details: errorText }
      }
      
      const error = new Error(`Failed with status ${status}: ${errorText}`) as Error & { detail?: string};
      if (errorJson.detail) {
        error.detail = errorJson.detail;
      }

      console.log('Response errorJson DETAIL:', error.detail);

      throw error;
    }

    const data = status === 204 ? undefined : await response.json();
    console.log('Response data:', data);
    console.log(' parse(data)',  parse(data));

    return parse(data);
  };
}

// Verificas si ya estás logueado previamente
const getInitialTokenState = (): TokenContextData => {
  const storedData = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (storedData) {
    try {
      const tokens = AuthResponseSchema.parse(JSON.parse(storedData));
      return { state: 'LOGGED_IN', tokens };
    } catch (err) {
      console.error(err);
    }
  }
  return { state: 'LOGGED_OUT' };
};

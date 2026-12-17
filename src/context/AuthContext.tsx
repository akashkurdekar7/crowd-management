import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { loginRequest } from '../services/auth.service';
import { AuthContext } from './AuthContext';
import type { AuthContextValue, LoginCredentials } from '../types/auth';

const TOKEN_KEY = 'crowd_management_token';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(TOKEN_KEY));

  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await loginRequest(credentials);

    sessionStorage.setItem(TOKEN_KEY, response.token);
    setToken(response.token);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

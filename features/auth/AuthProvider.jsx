import { useCallback, useEffect, useMemo, useState } from 'react';
import { clearAuth, getRefreshToken, getStoredUser, getValidToken, storeTokens } from '../../lib/auth';
import AuthContext from './context';
import { fetchMe, login as loginRequest, logoutRequest, register as registerRequest } from './api';

function persistSession({ token, refreshToken, user }) {
  if (typeof window === 'undefined') return;
  try {
    storeTokens({ token, refreshToken });
    if (user) localStorage.setItem('user', JSON.stringify(user));
  } catch {
    // Storage may be unavailable (private mode); the in-memory session still works.
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const storedToken = getValidToken();
    const storedUser = getStoredUser();
    const hasRefresh = Boolean(getRefreshToken());

    if (storedUser) setUser(storedUser);
    if (storedToken) setToken(storedToken);

    if (!storedToken && !hasRefresh) {
      setReady(true);
      return undefined;
    }

    // Revalidate the stored session (the API client transparently refreshes an
    // expired access token when a refresh token is available).
    fetchMe()
      .then((freshUser) => {
        if (cancelled) return;
        setUser(freshUser);
        setToken(getValidToken());
        persistSession({ user: freshUser });
      })
      .catch(() => {
        if (cancelled) return;
        clearAuth();
        setUser(null);
        setToken(null);
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginRequest(credentials);
    persistSession(data);
    setUser(data.user);
    setToken(data.token);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerRequest(payload);
    persistSession(data);
    setUser(data.user);
    setToken(data.token);
    return data;
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    clearAuth();
    setUser(null);
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, ready, login, register, logout, isAuthenticated: Boolean(token && user) }),
    [user, token, ready, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

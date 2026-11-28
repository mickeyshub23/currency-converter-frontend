import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import api, {
  getToken,
  setToken,
  clearToken,
  setUser,
  setRefreshToken,
  getRefreshToken,
  clearRefreshToken,
} from '../api';

const AuthContext = createContext(null);

const REFRESH_TOKEN_KEY = 'refresh_token';
const EMAIL_KEY = 'auth_email';
const USER_KEY = 'auth_user';

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(() => {
    try {
      const stored = localStorage.getItem(USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [accessToken, setAccessToken] = useState(getToken());

  const isAuthenticated = Boolean(accessToken);
  const isAdmin = user?.role === 'admin' || user?.role === 'staff';

  const loginStep1 = useCallback(async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    localStorage.setItem(EMAIL_KEY, email);
    return data;
  }, []);

  const registerStep1 = useCallback(async (name, email, password) => {
    const { data } = await api.post('/api/auth/register', { name, email, password });
    localStorage.setItem(EMAIL_KEY, email);
    return data;
  }, []);

  const verifyCode = useCallback(async (email, code) => {
    const { data } = await api.post('/api/auth/verify-code', { email, code });
    const token = data.accessToken;
    const refreshToken = data.refreshToken;
    if (!token) throw new Error('Unexpected server response');
    setToken(token);
    setAccessToken(token);
    setRefreshToken(refreshToken);
    setUserState(data.user || null);
    setUser(data.user || null);
    return data;
  }, []);

  const resendCode = useCallback(async (email) => {
    const { data } = await api.post('/api/auth/resend-code', { email });
    return data;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(EMAIL_KEY);
    setAccessToken(null);
    setUserState(null);
  }, []);

  const value = useMemo(() => ({
    user,
    isAuthenticated,
    isAdmin,
    loginStep1,
    registerStep1,
    verifyCode,
    resendCode,
    logout,
  }), [user, isAuthenticated, isAdmin, loginStep1, registerStep1, verifyCode, resendCode, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
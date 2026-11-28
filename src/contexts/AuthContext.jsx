import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import api from '../api';

const AuthContext = createContext(null);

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
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('auth_token') || '');

  const isAuthenticated = Boolean(accessToken);

  const applySession = useCallback((data) => {
    const token = data.accessToken;
    if (!token) throw new Error('Unexpected server response');
    localStorage.setItem('auth_token', token);
    setAccessToken(token);
    if (data.refreshToken) localStorage.setItem('refresh_token', data.refreshToken);
    if (data.user) {
      setUserState(data.user);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    }
    return data;
  }, []);

  const loginStep1 = useCallback(async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    localStorage.setItem(EMAIL_KEY, email);
    return applySession(data);
  }, [applySession]);

  const registerStep1 = useCallback(async (name, email, password) => {
    const { data } = await api.post('/api/auth/register', { name, email, password });
    localStorage.setItem(EMAIL_KEY, email);
    return applySession(data);
  }, [applySession]);

  const verifyCode = useCallback(async (email, code) => {
    const { data } = await api.post('/api/auth/verify-code', { email, code });
    return applySession(data);
  }, [applySession]);

  const resendCode = useCallback(async (email) => {
    const { data } = await api.post('/api/auth/resend-code', { email });
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(EMAIL_KEY);
    setAccessToken(null);
    setUserState(null);
  }, []);

  const value = useMemo(() => ({
    user,
    isAuthenticated,
    loginStep1,
    registerStep1,
    verifyCode,
    resendCode,
    logout,
  }), [user, isAuthenticated, loginStep1, registerStep1, verifyCode, resendCode, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
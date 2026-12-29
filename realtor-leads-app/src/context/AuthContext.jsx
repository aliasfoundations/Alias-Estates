import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getAuthToken, getCachedUser, setAuthToken, setCachedUser } from '../lib/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initialUser = getAuthToken() ? getCachedUser() : null;
  const [realtor, setRealtor] = useState(initialUser);
  const [loading, setLoading] = useState(!initialUser);

  useEffect(() => {
    let active = true;
    let retryTimer;

    const verifySession = (attempt = 0) => {
      api.auth
        .me()
        .then((res) => {
          if (active) {
            if (res?.token) setAuthToken(res.token);
            setRealtor(res.realtor);
            setCachedUser(res.realtor);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (!active) return;
          if (err?.status === 401) {
            setAuthToken('');
            setCachedUser(null);
            setRealtor(null);
            setLoading(false);
            return;
          }
          // Transient cold-start / network error: keep cached session and retry once
          setLoading(false);
          if (attempt < 1) {
            retryTimer = setTimeout(() => {
              if (active) verifySession(attempt + 1);
            }, 3500);
          }
        });
    };

    verifySession(0);
    return () => {
      active = false;
      clearTimeout(retryTimer);
    };
  }, []);

  const login = async (credentials) => {
    const res = await api.auth.login(credentials);
    setRealtor(res.realtor);
    return res.realtor;
  };

  const register = async (payload) => {
    const res = await api.auth.register(payload);
    setRealtor(res.realtor);
    return res.realtor;
  };

  const logout = async () => {
    await api.auth.logout();
    setRealtor(null);
  };

  const updateProfile = async (payload) => {
    const res = await api.auth.updateMe(payload);
    setRealtor(res.realtor);
    return res.realtor;
  };

  return (
    <AuthContext.Provider value={{ realtor, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

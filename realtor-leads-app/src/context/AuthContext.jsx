import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getAuthToken, getCachedUser, setAuthToken, setCachedUser } from '../lib/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initialUser = getAuthToken() ? getCachedUser() : null;
  const [realtor, setRealtor] = useState(initialUser);
  const [loading, setLoading] = useState(!initialUser);

  useEffect(() => {
    let active = true;
    api.auth
      .me()
      .then((res) => {
        if (active) {
          if (res?.token) setAuthToken(res.token);
          setRealtor(res.realtor);
          setCachedUser(res.realtor);
        }
      })
      .catch((err) => {
        if (!active) return;
        // Only log out on explicit 401; keep cached session during Render cold starts / network blips
        if (err?.status === 401) {
          setAuthToken('');
          setCachedUser(null);
          setRealtor(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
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

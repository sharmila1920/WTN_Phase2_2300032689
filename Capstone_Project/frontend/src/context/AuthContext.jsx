import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('agridirect_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('agridirect_token'));
  const [unreadCount, setUnreadCount] = useState(0);

  const persistAuth = (authResponse) => {
    localStorage.setItem('agridirect_token', authResponse.token);
    localStorage.setItem('agridirect_user', JSON.stringify(authResponse.user));
    setToken(authResponse.token);
    setUser(authResponse.user);
  };

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    persistAuth(res);
    return res.user;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    persistAuth(res);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('agridirect_token');
    localStorage.removeItem('agridirect_user');
    setToken(null);
    setUser(null);
    setUnreadCount(0);
  };

  const refreshUnread = async () => {
    if (!token) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await api.getUnreadCount();
      setUnreadCount(res?.count || 0);
    } catch {
      // silent if notification-service is offline
    }
  };

  useEffect(() => {
    refreshUnread();
    if (!token) return;
    const id = setInterval(refreshUnread, 15000);
    return () => clearInterval(id);
  }, [token]);

  const isFarmer = user?.role === 'FARMER' || user?.role === 'ADMIN';

  return (
    <AuthContext.Provider value={{ user, token, isFarmer, unreadCount, refreshUnread, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

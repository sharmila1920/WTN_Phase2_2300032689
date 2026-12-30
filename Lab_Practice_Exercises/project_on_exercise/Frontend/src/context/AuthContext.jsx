import React, { createContext, useContext, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('wtn_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('wtn_jwt_token'));

  const saveSession = (data) => {
    const userObj = {
      username: data.username,
      email: data.email,
      fullName: data.fullName,
      role: data.role,
    };
    localStorage.setItem('wtn_jwt_token', data.token);
    localStorage.setItem('wtn_user', JSON.stringify(userObj));
    setToken(data.token);
    setUser(userObj);
  };

  const login = async (username, password) => {
    const { data } = await authAPI.login({ username, password });
    saveSession(data);
    return data;
  };

  const register = async (payload) => {
    const { data } = await authAPI.register(payload);
    saveSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('wtn_jwt_token');
    localStorage.removeItem('wtn_user');
    setToken(null);
    setUser(null);
  };

  const hasRole = (...roles) => user && roles.includes(user.role);

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: Boolean(token && user), login, register, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

import React, { createContext, useContext, useState, useEffect } from 'react';
import authApi from '../api/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => authApi.getStoredUser());
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('hive_access_token'));
  const [isLoading, setIsLoading] = useState(true);

  const role = user?.role || null;
  const isAuthenticated = !!user && !!accessToken;

  useEffect(() => {
    const handleAuthExpired = () => {
      setUser(null);
      setAccessToken(null);
    };

    window.addEventListener('hive:auth:expired', handleAuthExpired);
    return () => window.removeEventListener('hive:auth:expired', handleAuthExpired);
  }, []);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('hive_access_token');
      if (token) {
        try {
          const me = await authApi.getMe();
          setUser(me);
          localStorage.setItem('hive_user', JSON.stringify(me));
          setAccessToken(token);
        } catch (err) {
          console.warn('Session restoration failed:', err);
          authApi.logout();
          setUser(null);
          setAccessToken(null);
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (identifier, password, portal) => {
    setIsLoading(true);
    try {
      const data = await authApi.login(identifier, password, portal);
      setUser(data.user);
      setAccessToken(data.access);
      return data;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData) => {
    setIsLoading(true);
    try {
      const data = await authApi.register(userData);
      setUser(data.user);
      setAccessToken(data.access);
      return data;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setAccessToken(null);
      setIsLoading(false);
    }
  };

  const refreshUser = async () => {
    try {
      const me = await authApi.getMe();
      setUser(me);
      localStorage.setItem('hive_user', JSON.stringify(me));
      return me;
    } catch (err) {
      console.error('Failed to refresh user profile', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        accessToken,
        isAuthenticated,
        isLoading,
        login,
        signup,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;

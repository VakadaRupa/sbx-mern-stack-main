import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../services/api';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('access_token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser && savedUser !== 'undefined') {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch (err) {
        // Clear invalid data
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.auth.login({ email, password });
      
      if (!response.success || response.error) {
        setError(response.error || 'Login failed');
        return null;
      }

      const { token, user: userData } = response;
      
      localStorage.setItem('access_token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setToken(token);
      setUser(userData);
      
      return userData;
    } catch (err) {
      const errorMsg = err.message || 'Login failed';
      setError(errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.auth.register(userData);
      
      if (!response.success || response.error) {
        setError(response.error || 'Registration failed');
        return null;
      }

      // Auto-login after successful registration
      const loginResponse = await api.auth.login({ 
        email: userData.email, 
        password: userData.password 
      });
      
      if (!loginResponse.success || loginResponse.error) {
        setError(loginResponse.error || 'Login after registration failed');
        return null;
      }

      const { token, user: userData_response } = loginResponse;
      
      localStorage.setItem('access_token', token);
      localStorage.setItem('user', JSON.stringify(userData_response));
      
      setToken(token);
      setUser(userData_response);
      
      return userData_response;
    } catch (err) {
      const errorMsg = err.message || 'Registration failed';
      setError(errorMsg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (token) {
        await api.auth.logout(token);
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
      setLoading(false);
    }
  };

  const updateProfile = async (data) => {
    if (!token) return null;
    
    setLoading(true);
    setError(null);
    try {
      const response = await api.auth.updateProfile(token, data);
      
      if (response.error) {
        setError(response.error);
        return null;
      }

      const updatedUser = { ...user, ...response };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      
      return updatedUser;
    } catch (err) {
      setError(err.message || 'Update failed');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (permission) => {
    if (!user) return false;
    
    const permissions = {
      viewer: ['view'],
      engineer: ['view', 'create', 'edit'],
      manager: ['view', 'create', 'edit', 'manage_users'],
      admin: ['view', 'create', 'edit', 'delete', 'manage_users'],
    };

    return (permissions[user.role] || []).includes(permission);
  };

  const value = {
    user,
    token,
    loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    hasPermission,
    isAuthenticated: !!user && !!token,
    isAdmin: user?.role === 'admin',
    isManager: user?.role === 'manager',
    isEngineer: user?.role === 'engineer',
    isViewer: user?.role === 'viewer',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types.js';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  loginError: string | null;
  setLoginError: (error: string | null) => void;
  login: (email: string, registrationData?: any) => Promise<boolean>;
  logout: () => void;
  verifyUserInState: (userId: string) => Promise<boolean>;
  deleteUserInState: (userId: string) => Promise<boolean>;
  users: User[];
  refreshUsers: () => Promise<void>;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('foodbridge-user');
    return saved ? JSON.parse(saved) : null;
  });
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleSetShowLoginModal = (show: boolean) => {
    setShowLoginModal(show);
    if (!show) {
      setLoginError(null);
    }
  };

  const refreshUsers = async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
        // Sync logged in user if they exist
        if (user) {
          const updatedMe = data.find((u: User) => u.id === user.id);
          if (updatedMe) {
            setUser(updatedMe);
            localStorage.setItem('foodbridge-user', JSON.stringify(updatedMe));
          }
        }
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  useEffect(() => {
    refreshUsers();
  }, []);

  const login = async (email: string, registrationData?: any): Promise<boolean> => {
    setLoading(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, ...registrationData }),
      });

      const data = await res.json();
      if (res.ok) {
        if (data.success && data.user) {
          setUser(data.user);
          localStorage.setItem('foodbridge-user', JSON.stringify(data.user));
          await refreshUsers();
          setLoading(false);
          return true;
        } else {
          setLoginError(data.message || 'Login failed.');
        }
      } else {
        setLoginError(data.message || 'Unauthorized or invalid credentials.');
      }
      setLoading(false);
      return false;
    } catch (err) {
      console.error('Login error:', err);
      setLoginError('A connection/network error occurred.');
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('foodbridge-user');
  };

  const verifyUserInState = async (userId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/users/${userId}/verify`, { method: 'PUT' });
      if (res.ok) {
        await refreshUsers();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to verify user:', err);
      return false;
    }
  };

  const deleteUserInState = async (userId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
      if (res.ok) {
        setUsers(prev => prev.filter(u => u.id !== userId));
        await refreshUsers();
        if (user && user.id === userId) {
          logout();
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to delete user:', err);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginError,
        setLoginError,
        login,
        logout,
        verifyUserInState,
        deleteUserInState,
        users,
        refreshUsers,
        showLoginModal,
        setShowLoginModal: handleSetShowLoginModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// ==========================================================
// AUTHENTICATION CONTEXT (JWT / ROLE-BASED ACCESS CONTROL)
// No public registration. Only Admin creates accounts.
// ==========================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { db } from '../services/db';

interface AuthContextType {
  currentUser: User | null;
  currentRole: UserRole | null;
  login: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  switchUser: (userId: string) => void;
  availableUsers: User[];
  refreshUserData: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CURRENT_USER_ID_KEY = 'school_erp_auth_user_id';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);

  const refreshUserData = () => {
    const state = db.getState();
    setAvailableUsers(state.users);

    const savedUserId = sessionStorage.getItem(CURRENT_USER_ID_KEY);
    if (savedUserId) {
      const user = state.users.find(u => u.id === savedUserId);
      if (user && user.is_active) {
        setCurrentUser(user);
        return;
      }
    }
  };

  useEffect(() => {
    refreshUserData();
    return db.subscribe(() => refreshUserData());
  }, []);

  const login = async (username: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (res.status === 401 || res.status === 429) {
        const errData = (await res.json()) as { error?: string };
        return { ok: false, error: errData.error || 'Invalid username or password.' };
      }
      if (res.ok) {
        const okData = (await res.json()) as { ok: boolean; user?: User };
        if (okData.ok && okData.user) {
          setCurrentUser(okData.user);
          sessionStorage.setItem(CURRENT_USER_ID_KEY, okData.user.id);
          return { ok: true };
        }
      }
    } catch {
      // Offline / vite dev fallback
    }

    const state = db.getState();
    const user = state.users.find(
      u => u.username.toLowerCase() === username.trim().toLowerCase() && u.password_hash === password.trim()
    );

    if (user && user.is_active) {
      setCurrentUser(user);
      sessionStorage.setItem(CURRENT_USER_ID_KEY, user.id);
      return { ok: true };
    }
    return { ok: false, error: 'Invalid username or password.' };
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem(CURRENT_USER_ID_KEY);
  };

  const switchUser = (userId: string) => {
    const state = db.getState();
    const user = state.users.find(u => u.id === userId);
    if (user && user.is_active) {
      setCurrentUser(user);
      sessionStorage.setItem(CURRENT_USER_ID_KEY, user.id);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole: currentUser ? currentUser.role : null,
        login,
        logout,
        switchUser,
        availableUsers,
        refreshUserData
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

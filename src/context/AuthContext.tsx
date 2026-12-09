// ==========================================================
// AUTHENTICATION CONTEXT (HTTPONLY JWT + ROLE-BASED ACCESS)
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

const DEV_USER_ID_KEY = 'school_erp_dev_user_id';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);

  const refreshUserData = () => {
    const state = db.getState();
    setAvailableUsers(state.users);
  };

  useEffect(() => {
    let active = true;
    const bootstrapAuth = async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (res.ok) {
          const json = (await res.json()) as { authenticated?: boolean; user?: User };
          if (active && json.authenticated && json.user) {
            setCurrentUser(json.user);
            db.setAuthenticated(true);
            return;
          }
        }
      } catch {
        // Offline / local Vite dev fallback
      }

      if (import.meta.env.DEV) {
        const saved = sessionStorage.getItem(DEV_USER_ID_KEY);
        if (saved && active) {
          const user = db.getState().users.find(u => u.id === saved && u.is_active === 1);
          if (user) {
            setCurrentUser(user);
            db.setAuthenticated(true);
          }
        }
      }
    };

    void bootstrapAuth();
    refreshUserData();
    const unsub = db.subscribe(() => refreshUserData());
    return () => {
      active = false;
      unsub();
    };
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
          db.setAuthenticated(true);
          return { ok: true };
        }
      }
    } catch {
      // Offline / local Vite dev fallback
    }

    if (import.meta.env.DEV) {
      const state = db.getState();
      const user = state.users.find(
        u => u.username.toLowerCase() === username.trim().toLowerCase() && u.password_hash === password.trim()
      );
      if (user && user.is_active) {
        setCurrentUser(user);
        sessionStorage.setItem(DEV_USER_ID_KEY, user.id);
        db.setAuthenticated(true);
        return { ok: true };
      }
    }

    return { ok: false, error: 'Invalid username or password.' };
  };

  const logout = () => {
    setCurrentUser(null);
    db.setAuthenticated(false);
    sessionStorage.removeItem(DEV_USER_ID_KEY);
    void fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  };

  const switchUser = (userId: string) => {
    if (!import.meta.env.DEV) return;
    const state = db.getState();
    const user = state.users.find(u => u.id === userId);
    if (user && user.is_active) {
      setCurrentUser(user);
      sessionStorage.setItem(DEV_USER_ID_KEY, user.id);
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
        refreshUserData,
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

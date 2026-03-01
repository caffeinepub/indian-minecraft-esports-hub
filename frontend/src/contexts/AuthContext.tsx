import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { AppSession, saveSession, getSession, clearSession } from '../lib/auth';

interface AuthContextValue {
  session: AppSession | null;
  setSession: (session: AppSession | null) => void;
  logout: () => void;
  isAdmin: boolean;
  isPlayer: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [session, setSessionState] = useState<AppSession | null>(() => getSession());

  const setSession = useCallback((s: AppSession | null) => {
    setSessionState(s);
    if (s) {
      saveSession(s);
    } else {
      clearSession();
    }
  }, []);

  const logout = useCallback(async () => {
    setSession(null);
    queryClient.clear();
    await clear();
  }, [setSession, queryClient, clear]);

  // Sync session from storage on mount
  useEffect(() => {
    const stored = getSession();
    if (stored) {
      setSessionState(stored);
    }
  }, []);

  const isAdmin = session?.role === 'admin';
  const isPlayer = session?.role === 'player';
  const isAuthenticated = session !== null;

  return (
    <AuthContext.Provider value={{ session, setSession, logout, isAdmin, isPlayer, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

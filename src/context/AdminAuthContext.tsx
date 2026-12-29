import { createContext, useContext, useState, type ReactNode } from 'react';
import { readSession, removeSession, writeSession } from '../lib/storage';

export const DEMO_ADMIN = {
  username: 'admin',
  password: 'admin123',
  name: 'مدیر نمایشی',
};

interface AdminAuthContextValue {
  isAuthenticated: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => readSession<boolean>('admin-session', false) === true);

  const login = (username: string, password: string): boolean => {
    if (username.trim() === DEMO_ADMIN.username && password === DEMO_ADMIN.password) {
      setIsAuthenticated(true);
      writeSession('admin-session', true);
      return true;
    }
    return false;
  };

  const logout = (): void => {
    setIsAuthenticated(false);
    removeSession('admin-session');
  };

  return <AdminAuthContext.Provider value={{ isAuthenticated, login, logout }}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}

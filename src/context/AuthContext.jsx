import { createContext, useCallback, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useData } from './DataContext';

const AuthContext = createContext(null);

// Mock auth: we only remember which seeded user is "logged in".
export function AuthProvider({ children }) {
  const { users } = useData();
  const [userId, setUserId] = useLocalStorage('ard:session', null);

  const currentUser = useMemo(() => users.find((u) => u.id === userId) || null, [users, userId]);

  const login = useCallback((id) => setUserId(id), [setUserId]);
  const logout = useCallback(() => setUserId(null), [setUserId]);

  const value = useMemo(() => ({ currentUser, login, logout }), [currentUser, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem('resume_ai_token');
    const stored = localStorage.getItem('resume_ai_user');
    if (token && stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        // invalid stored data
      }
    }
    setLoading(false);
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('resume_ai_token', token);
    localStorage.setItem('resume_ai_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('resume_ai_token');
    localStorage.removeItem('resume_ai_user');
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const res = await authApi.getMe();
      const updated = res.data;
      localStorage.setItem('resume_ai_user', JSON.stringify(updated));
      setUser(updated);
      return updated;
    } catch {
      logout();
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

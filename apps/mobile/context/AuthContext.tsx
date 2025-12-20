import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Platform } from 'react-native';
import { api, User } from '../lib/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, displayName: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const storage = {
  data: new Map<string, string>(),
  
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      try {
        return localStorage.getItem(key);
      } catch {
        return this.data.get(key) || null;
      }
    }
    return this.data.get(key) || null;
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem(key, value);
      } catch {
        this.data.set(key, value);
      }
    } else {
      this.data.set(key, value);
    }
  },
  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        localStorage.removeItem(key);
      } catch {
        this.data.delete(key);
      }
    } else {
      this.data.delete(key);
    }
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const storedUser = await storage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      const result = await api.getMe();
      if (result.success && result.user) {
        setUser(result.user);
        await storage.setItem('user', JSON.stringify(result.user));
      } else if (!storedUser) {
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const result = await api.login(email, password);
    if (result.success && result.user) {
      setUser(result.user);
      await storage.setItem('user', JSON.stringify(result.user));
    }
    return result;
  };

  const register = async (email: string, password: string, displayName: string) => {
    const result = await api.register(email, password, displayName);
    if (result.success && result.user) {
      setUser(result.user);
      await storage.setItem('user', JSON.stringify(result.user));
    }
    return result;
  };

  const logout = async () => {
    await api.logout();
    setUser(null);
    await storage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

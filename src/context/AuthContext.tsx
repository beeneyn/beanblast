import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string | null;
  avatar: string | null;
  gamesPlayed: number;
  gamesWon: number;
  coins: number;
  elo: number;
  peakElo: number;
  rank: string;
  rankColor: string;
}

interface RecordResult {
  coinsEarned: number;
  eloChange: number;
  newElo: number;
  rank: string;
  rankColor: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, username: string, password: string, displayName?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  recordWin: (playerCount: number, opponentElos?: number[]) => Promise<RecordResult>;
  recordGame: (playerCount: number, placement: number, opponentElos?: number[]) => Promise<{ eloChange: number; newElo: number }>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const response = await fetch('/api/auth/user', { credentials: 'include' });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  }

  async function login(email: string, password: string) {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });

      const data = await response.json();
      if (response.ok) {
        setUser(data.user);
        return { success: true };
      }
      return { success: false, error: data.message };
    } catch (error) {
      return { success: false, error: 'Login failed. Please try again.' };
    }
  }

  async function signup(email: string, username: string, password: string, displayName?: string) {
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, username, password, displayName }),
        credentials: 'include',
      });

      const data = await response.json();
      if (response.ok) {
        setUser(data.user);
        return { success: true };
      }
      return { success: false, error: data.message };
    } catch (error) {
      return { success: false, error: 'Signup failed. Please try again.' };
    }
  }

  async function logout() {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      setUser(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }

  async function recordWin(playerCount: number, opponentElos: number[] = []): Promise<RecordResult> {
    const defaultResult: RecordResult = { coinsEarned: 0, eloChange: 0, newElo: 1000, rank: 'Silver', rankColor: '#c0c0c0' };
    try {
      const response = await fetch('/api/user/record-win', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerCount, opponentElos }),
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setUser(prev => prev ? {
          ...prev,
          gamesWon: data.gamesWon,
          gamesPlayed: data.gamesPlayed,
          coins: data.coins,
          elo: data.elo,
          peakElo: data.peakElo,
          rank: data.rank,
          rankColor: data.rankColor,
        } : null);
        return {
          coinsEarned: data.coinsEarned || 0,
          eloChange: data.eloChange || 0,
          newElo: data.elo || 1000,
          rank: data.rank || 'Silver',
          rankColor: data.rankColor || '#c0c0c0',
        };
      }
    } catch (error) {
      console.error('Failed to record win:', error);
    }
    return defaultResult;
  }

  async function recordGame(playerCount: number, placement: number, opponentElos: number[] = []): Promise<{ eloChange: number; newElo: number }> {
    try {
      const response = await fetch('/api/user/record-game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerCount, placement, opponentElos }),
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setUser(prev => prev ? {
          ...prev,
          gamesPlayed: data.gamesPlayed,
          elo: data.elo,
          rank: data.rank,
          rankColor: data.rankColor,
        } : null);
        return { eloChange: data.eloChange || 0, newElo: data.elo || 1000 };
      }
    } catch (error) {
      console.error('Failed to record game:', error);
    }
    return { eloChange: 0, newElo: 1000 };
  }

  async function refreshUser() {
    try {
      const response = await fetch('/api/auth/user', { credentials: 'include' });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, recordWin, recordGame, refreshUser }}>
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

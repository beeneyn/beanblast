import Constants from 'expo-constants';

const getApiUrl = () => {
  if (__DEV__) {
    const devDomain = Constants.expoConfig?.extra?.apiUrl;
    if (devDomain) return devDomain;
    return 'http://127.0.0.1:3001';
  }
  return Constants.expoConfig?.extra?.apiUrl || '';
};

export const API_URL = getApiUrl();
export const WS_URL = API_URL.replace('https://', 'wss://').replace('http://', 'ws://');

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatar?: string;
  coins: number;
  wins: number;
  gamesPlayed: number;
  elo: number;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  error?: string;
}

export const api = {
  async register(email: string, password: string, displayName: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, displayName }),
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error || 'Registration failed' };
      }
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, error: 'Network error' };
    }
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error || 'Login failed' };
      }
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, error: 'Network error' };
    }
  },

  async logout(): Promise<{ success: boolean }> {
    try {
      await fetch(`${API_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      return { success: true };
    } catch {
      return { success: false };
    }
  },

  async getMe(): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_URL}/api/auth/me`, {
        credentials: 'include',
      });
      if (!response.ok) {
        return { success: false };
      }
      const data = await response.json();
      return { success: true, user: data.user };
    } catch {
      return { success: false };
    }
  },

  async createGame(maxPlayers: number = 4): Promise<{ success: boolean; gameId?: string; joinCode?: string; error?: string }> {
    try {
      const response = await fetch(`${API_URL}/api/games`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxPlayers }),
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error };
      }
      return { success: true, gameId: data.id, joinCode: data.joinCode };
    } catch {
      return { success: false, error: 'Network error' };
    }
  },

  async joinGame(joinCode: string): Promise<{ success: boolean; gameId?: string; error?: string }> {
    try {
      const response = await fetch(`${API_URL}/api/games/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ joinCode }),
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error };
      }
      return { success: true, gameId: data.gameId };
    } catch {
      return { success: false, error: 'Network error' };
    }
  },

  async findMatch(): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_URL}/api/matchmaking/join`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error };
      }
      return { success: true };
    } catch {
      return { success: false, error: 'Network error' };
    }
  },
};

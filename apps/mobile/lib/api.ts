import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getApiUrl = () => {
  // Check for configured API URL first
  const configuredUrl = Constants.expoConfig?.extra?.apiUrl;
  if (configuredUrl) return configuredUrl;
  
  // For web platform in Replit, construct the backend URL
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const currentHost = window.location.hostname;
    const protocol = window.location.protocol;
    
    console.log('[API] Current hostname:', currentHost);
    
    // If running on Replit dev domain, modify the hostname for port 3001
    // Format: {uuid}-00-{region}.{cluster}.replit.dev (port 5000)
    // For port 3001: {uuid}-3001-00-{region}.{cluster}.replit.dev
    if (currentHost.includes('replit.dev') || currentHost.includes('repl.co')) {
      // Replace -00- with -3001-00- to target port 3001
      const newHost = currentHost.replace('-00-', '-3001-00-');
      const url = `${protocol}//${newHost}`;
      console.log('[API] Using Replit URL:', url);
      return url;
    }
    
    // Local development
    console.log('[API] Using localhost:3001');
    return 'http://localhost:3001';
  }
  
  // For native apps, use localhost
  return 'http://127.0.0.1:3001';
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

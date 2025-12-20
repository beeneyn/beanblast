import { WS_URL } from './api';

export type WSMessage = {
  type: string;
  [key: string]: any;
};

export type WSMessageHandler = (message: WSMessage) => void;

class WebSocketManager {
  private ws: WebSocket | null = null;
  private handlers: Set<WSMessageHandler> = new Set();
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private gameId: string | null = null;
  private userId: string | null = null;

  connect(gameId: string, userId: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.disconnect();
    }

    this.gameId = gameId;
    this.userId = userId;

    const wsUrl = `${WS_URL}/ws?gameId=${gameId}&odId=${userId}`;
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.notifyHandlers({ type: 'connected' });
    };

    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this.notifyHandlers(message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
      this.notifyHandlers({ type: 'disconnected' });
      this.scheduleReconnect();
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  private scheduleReconnect() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }
    if (this.gameId && this.userId) {
      this.reconnectTimeout = setTimeout(() => {
        if (this.gameId && this.userId) {
          this.connect(this.gameId, this.userId);
        }
      }, 3000);
    }
  }

  disconnect() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.gameId = null;
    this.userId = null;
  }

  send(message: WSMessage) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, cannot send message');
    }
  }

  addHandler(handler: WSMessageHandler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  private notifyHandlers(message: WSMessage) {
    this.handlers.forEach(handler => handler(message));
  }
}

export const wsManager = new WebSocketManager();
